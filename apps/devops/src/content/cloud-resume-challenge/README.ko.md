# Cloud Resume Challenge: Cloudflare와 AWS로 만든 비용 안전 서버리스 이력서

### 🗨️ 프로젝트 소개

> Cloud Resume Challenge는 실제 클라우드 서비스로 이력서를 온라인에 올리는 16단계 프로젝트입니다. 방문자 카운터는 서버리스 API와 데이터베이스 위에서 동작합니다. 모든 구성 요소는 CI/CD와 Infrastructure as Code로 배포합니다.
>
> 이 빌드는 한 가지 원칙을 따릅니다. 예상하지 못한 AWS 요금이 나올 위험이 없어야 합니다. 프리 티어를 넘어 과금될 수 있는 기본 서비스는 같은 일을 하는 무료 서비스로 바꿨습니다.

### 💠 프로젝트 유형

- 공식 AWS 버전의 Cloud Resume Challenge를 따릅니다.
- 이 포트폴리오와 같은 저장소 안에서 진행하는 개인 빌드입니다.
- junhanshin.com과 devops.junhanshin.com 두 사이트가 모두 이력서 역할을 합니다.

### 💠 범위와 담당

아래 표는 빌드의 각 영역과 해당 디렉터리를 정리한 것입니다.

| 영역 | 담당 범위 | 디렉터리 |
|---|---|---|
| 정적 사이트 | Cloudflare Pages가 junhanshin.com과 devops.junhanshin.com을 호스팅합니다. 두 사이트의 DNS와 HTTPS도 Cloudflare가 처리합니다. | `apps/` |
| 카운터 백엔드 | Python Lambda 함수가 DynamoDB 항목 하나에 방문자 수를 기록합니다. 함수 URL로 두 사이트에 공개합니다. | `backend/functions/counter/` |
| 인프라와 IaC | Terraform이 카운터 백엔드와 IAM 역할을 정의합니다. 별도의 bootstrap이 상태 버킷과 배포 역할을 만듭니다. | `infra/` |
| CI/CD | GitHub Actions 워크플로 두 개가 프로젝트를 배포합니다. 하나는 백엔드를 적용하고, 다른 하나는 두 사이트를 배포합니다. | `.github/workflows/` |

---

## 설계 원칙

**예상하지 못한 요금이 나올 위험이 없습니다.** 빌드에 쓰는 모든 AWS 서비스는 무료 제공량 안에서 동작합니다. 설계에서 놓친 비용은 $1 예산 알림이 잡아냅니다.

**저장된 키가 없습니다.** GitHub Actions는 OIDC로 AWS 역할을 맡습니다. 이 역할은 `main`으로의 push와 pull request만 신뢰합니다.

**모든 계층에서 최소 권한을 지킵니다.** 함수는 테이블 하나를 업데이트하고 자기 로그를 쓸 수만 있습니다. 배포 역할은 Lambda에 역할 하나만 넘길 수 있습니다.

## 기본 과제에서 바꾼 부분

| 단계 | 기본 과제 | 이 빌드 | 이유 |
|---|---|---|---|
| 자격증 | AWS Cloud Practitioner | AWS Solutions Architect – Associate | 과제 규칙상 더 높은 단계의 시험도 인정됩니다. 2026년 11월에 합격했습니다. |
| 정적 웹사이트 | S3 | Cloudflare Pages | Cloudflare Pages는 정적 사이트를 무료로 호스팅합니다. |
| HTTPS | CloudFront | Cloudflare SSL과 CDN | Cloudflare가 인증서를 무료로 발급합니다. |
| DNS | Route 53 | Cloudflare DNS | Route 53 호스티드 존은 매달 $0.50이 과금됩니다. |
| API | API Gateway | Lambda 함수 URL | API Gateway의 프리 티어는 12개월 후에 끝납니다. |
| Infrastructure as code | AWS SAM | Terraform | Terraform은 KT Cloud 과정에서 배운 도구입니다. |
| 프론트엔드 CI/CD | GitHub Actions에서 S3로 | GitHub Actions에서 Cloudflare Pages로 | 호스팅을 바꾼 데 맞춰 파이프라인도 바꿨습니다. |

나머지 9단계는 과제에 적힌 대로 따릅니다. CloudFront를 쓰지 않기 때문에 과제에서 보통 다루는 CDN 설정도 하지 않습니다.

## 아키텍처 한눈에 보기

```
브라우저 (junhanshin.com, devops.junhanshin.com)
  │
  ├──► Cloudflare DNS + SSL/CDN ──► Cloudflare Pages
  │
  └──► 방문자 카운터 스크립트 (브라우저당 하루 한 번)
          │
          ▼
       Lambda 함수 URL (Python 3.13, CORS 허용 목록)
          │
          ▼
       DynamoDB crc-counter (읽기 5 / 쓰기 5 유닛)

Terraform       → Lambda, 함수 URL, DynamoDB, IAM, 로그 그룹
GitHub Actions  → 백엔드를 적용하고 두 사이트를 배포
```

## 🚀 시작하기

### 사전 준비

- AWS CLI를 설치하고 `aws configure`로 설정합니다.
- Terraform 1.11 이상을 설치합니다.
- 두 사이트를 로컬에서 빌드하려면 Node.js 22를 설치합니다.
- Cloudflare 계정에서 도메인과 두 Pages 프로젝트 `junhanshin-root`, `junhanshin-devops`를 운영합니다.

### 최초 1회 bootstrap

bootstrap은 상태 버킷과 배포 역할을 만듭니다. GitHub OIDC 공급자도 함께 만듭니다. 자기 상태는 로컬 머신에 보관하고, 한 번만 직접 실행합니다.

```bash
cd infra/bootstrap
terraform init
terraform apply -var 'state_bucket_name=<globally-unique-name>'
```

`infra/backend.hcl.example`을 `infra/backend.hcl`로 복사하고, 버킷 값을 `state_bucket` 출력값으로 설정합니다. `backend.hcl`은 Git에서 제외됩니다.

### GitHub 설정

| 이름 | 종류 | 값 |
| --- | --- | --- |
| `AWS_DEPLOY_ROLE_ARN` | Secret | bootstrap의 `deploy_role_arn` 출력값 |
| `TF_STATE_BUCKET` | Secret | bootstrap의 `state_bucket` 출력값 |
| `CLOUDFLARE_API_TOKEN` | Secret | Cloudflare Pages 편집 권한이 있는 토큰 |
| `CLOUDFLARE_ACCOUNT_ID` | Secret | 두 Pages 프로젝트를 소유한 계정 |
| `COUNTER_URL` | Variable | 첫 apply 후의 `counter_url` 출력값 |

### 첫 배포

1. `infra/`를 바꾸는 push가 `main`에 올라가면 `infra.yml`이 실행됩니다. 워크플로는 마지막에 `counter_url`을 출력합니다.
2. `COUNTER_URL` 변수를 그 값으로 설정합니다.
3. Actions 탭에서 `pages.yml`을 실행합니다. 이후 두 사이트에 방문자 수가 표시됩니다.

> ℹ️ 상태 점검과 재배포는 RUNBOOK.md에서 다룹니다. 리소스 정리 방법도 함께 다룹니다.

---

## 방문자 카운터

방문자가 두 사이트 중 하나를 열면 카운터 스크립트가 실행됩니다. 브라우저마다 하루에 한 번 요청을 보냅니다. 두 사이트의 방문은 하나의 공유 합계에 더해집니다.

함수는 원자적 `ADD`로 DynamoDB 항목 하나를 업데이트합니다. 동시에 도착한 두 요청은 두 번 증가합니다. 맨 처음 들어온 요청이 항목을 만들고 1을 반환합니다.

## 보안 통제

브라우저의 JavaScript는 요청에 서명할 수 없어서 함수 URL은 공개되어 있습니다. CORS는 다른 사이트가 응답을 읽지 못하게 막습니다. 하지만 `curl`로 직접 호출하는 것은 막지 못합니다. 실제로 한도를 지키는 것은 예약 동시성 5입니다. 다섯 건을 넘는 동시 호출에는 방문자에게 429가 반환됩니다.

실행 역할은 테이블 하나에 대한 `dynamodb:UpdateItem`을 허용합니다. 함수가 자기 로그를 쓰는 것도 허용합니다. 함수는 테이블의 어떤 항목도 읽거나 삭제할 수 없습니다.

배포 정책은 각 구문을 직접 작성했습니다. 그 안의 `iam:PassRole` 항목은 역할 하나만 지정합니다. CI는 다른 어떤 자격 증명도 Lambda 함수에 넘길 수 없습니다.

## 배포

`apps/`를 바꾸는 push가 `main`에 올라갈 때마다 `pages.yml`이 두 사이트를 빌드합니다. Wrangler가 각 사이트를 해당 Cloudflare Pages 프로젝트에 배포합니다.

`infra.yml`은 백엔드를 바꾸는 pull request마다 Terraform을 검사하고 plan을 만듭니다. plan은 `main`으로의 push에서만 적용합니다. Python 테스트를 작성하면 테스트가 먼저 실행됩니다. 테스트가 실패하면 plan 전에 워크플로가 멈춥니다.

두 워크플로 모두 자격 증명을 저장하지 않습니다. Cloudflare는 Pages로 권한을 제한한 API 토큰을 씁니다. AWS는 GitHub Actions가 OIDC로 맡는 역할을 씁니다.

## 비용

월 목표 비용은 $0.00입니다. 각 AWS 서비스는 무료 제공량 안에서 동작합니다.

| 서비스 | 무료 제공량 | 이 빌드 |
|---|---|---|
| DynamoDB | 읽기 25, 쓰기 25 유닛 | 읽기 5, 쓰기 5 유닛 |
| Lambda | 월 100만 건 요청 | 한도보다 훨씬 적게 사용 |
| CloudWatch Logs | 월 5 GB | 로그는 14일 후 만료됩니다. |
| Cloudflare Pages | 무료 플랜 | 프로젝트 두 개 |
| S3 | 상시 무료가 아님 | 작은 상태 파일 하나의 비용은 월 $0.01 미만입니다. |

계정에서 비용이 발생하기 시작하면 $1 AWS Budgets 알림이 이메일을 보냅니다. 도메인 등록 비용은 별도로 내고 있어서 여기에는 포함하지 않았습니다.

---

## 로드맵

인프라 코드와 두 워크플로는 작성을 마쳤습니다. 다음 단계는 AWS로의 첫 배포입니다. 그 뒤로 아래 항목을 진행합니다.

- **페이지 로드 카운터.** 지금 카운터는 junhanshin.com의 터미널 명령에 응답합니다. 앞으로는 두 사이트의 스크립트가 브라우저마다 하루에 한 번씩 방문을 셉니다.
- **허용 출처 추가.** 지금 CORS 목록은 junhanshin.com만 허용합니다. devops.junhanshin.com을 추가하면 워크스페이스도 같은 방문자 수를 함께 씁니다.
- **파이프라인 테스트.** DynamoDB를 모킹한 Python 테스트가 매번 plan 전에 `infra.yml`에서 실행됩니다.
- **예산 알림.** $1 AWS Budgets 알림이 요금이 커지기 전에 이메일로 알려 줍니다.
- **블로그 글.** dev.to나 이 포트폴리오에 글을 올리며 과제를 마무리합니다.
