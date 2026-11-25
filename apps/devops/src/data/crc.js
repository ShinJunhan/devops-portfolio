// Content for the Cloud Resume Challenge page's own sections: the workflow
// map, the requirements board, the build checklist, the cost estimate and the
// file tree. Kept out of projects.js because it is several times the size of
// any other project's entry, and nothing else reads it.
//
// The one piece that does live in projects.js is the list of finished build
// tasks (`buildProgress.done`), because that is the line that changes as the
// work moves and the local edit mode copies it out in that shape.
//
// Icon paths are relative to src/assets/icons/ and carry no extension. A null
// icon draws the globe glyph instead.

// The map is drawn on a fixed 970 x 395 canvas. Boxes are 165 x 66.
export const CRC_MAP = {
  status: 'Planned',
  nodes: [
  {
    "id": "push",
    "x": 15,
    "y": 107,
    "provider": "GitHub",
    "title": "Push to main",
    "sub": "one commit",
    "icon": "tools/github",
    "does": "A push to main starts the workflow for the files that changed.",
    "decision": "Terraform plans on every pull request and applies only from main.",
    "guardrail": "A pull request from a fork gets no AWS access. It cannot plan or apply anything."
  },
  {
    "id": "pages",
    "x": 205,
    "y": 40,
    "provider": "GitHub Actions",
    "title": "pages.yml",
    "sub": "npm ci, vite build",
    "icon": "tools/github-actions",
    "does": "This workflow builds both Vite apps and deploys them to Cloudflare Pages with Wrangler.",
    "decision": "One workflow ships both résumé sites.",
    "guardrail": "The workflow signs in with a Cloudflare API token that can only reach Pages."
  },
  {
    "id": "cfp",
    "x": 400,
    "y": 40,
    "provider": "Cloudflare",
    "title": "Cloudflare Pages",
    "sub": "DNS, SSL, CDN",
    "icon": "tools/cloudflare-pages",
    "does": "Cloudflare Pages serves junhanshin.com and devops.junhanshin.com over HTTPS.",
    "decision": "Cloudflare Pages replaces S3 and CloudFront. Cloudflare DNS replaces Route 53.",
    "guardrail": "The build pays no $0.50 monthly charge for a Route 53 hosted zone."
  },
  {
    "id": "site",
    "x": 595,
    "y": 40,
    "provider": "Browser",
    "title": "Résumé pages",
    "sub": "both sites",
    "icon": null,
    "does": "The page counts each visitor once per browser per day.",
    "decision": "Visits on both sites add up to one shared total.",
    "guardrail": "A visitor who comes back on the same day does not add a new visit."
  },
  {
    "id": "furl",
    "x": 790,
    "y": 40,
    "provider": "AWS",
    "title": "Function URL",
    "sub": "CORS allow-list",
    "icon": "aws/lambda",
    "does": "The function URL lets both résumé sites call the counter over HTTPS.",
    "decision": "A function URL replaces API Gateway because the API Gateway free tier ends after 12 months.",
    "guardrail": "CORS blocks other sites from reading the count. The concurrency cap turns away scripts that call the URL too often."
  },
  {
    "id": "infra",
    "x": 205,
    "y": 175,
    "provider": "GitHub Actions",
    "title": "infra.yml",
    "sub": "test, plan, apply",
    "icon": "tools/github-actions",
    "does": "This workflow runs the tests and the Terraform plan. It applies the plan only on main.",
    "decision": "Terraform runs from CI instead of from a laptop.",
    "guardrail": "A failing test stops the run before apply. A pull request never reaches apply."
  },
  {
    "id": "oidc",
    "x": 400,
    "y": 175,
    "provider": "AWS IAM",
    "title": "OIDC role",
    "sub": "web identity",
    "icon": "aws/iam",
    "does": "GitHub trades the job token for AWS credentials that expire when the job ends.",
    "decision": "The role trusts only the main branch and pull requests.",
    "guardrail": "The repository stores no AWS access keys."
  },
  {
    "id": "tf",
    "x": 595,
    "y": 175,
    "provider": "Terraform",
    "title": "Terraform apply",
    "sub": "S3 state, lock file",
    "icon": "tools/terraform",
    "does": "Terraform builds the counter backend from the files in infra/.",
    "decision": "An S3 lock file locks the state in place of a DynamoDB table.",
    "guardrail": "A hand-written deploy policy lets CI pass only one IAM role."
  },
  {
    "id": "lambda",
    "x": 790,
    "y": 175,
    "provider": "AWS",
    "title": "Counter function",
    "sub": "Python 3.13, arm64",
    "icon": "aws/lambda",
    "does": "The function adds one to the count and returns the new total.",
    "decision": "The function keeps a reserved concurrency of 5.",
    "guardrail": "At most five calls run at once. Any call past five returns a 429 error and costs nothing."
  },
  {
    "id": "budget",
    "x": 205,
    "y": 310,
    "provider": "AWS Budgets",
    "title": "Budget alert",
    "sub": "$1 a month",
    "icon": "aws/aws",
    "does": "AWS Budgets sends an email when the account starts to cost money.",
    "decision": "The alert fires at $1 a month to catch any cost early.",
    "guardrail": "The alert catches costs the design missed. A leaked URL under heavy traffic is the most likely case."
  },
  {
    "id": "role",
    "x": 595,
    "y": 310,
    "provider": "AWS IAM",
    "title": "Execution role",
    "sub": "dynamodb:UpdateItem",
    "icon": "aws/iam",
    "does": "The role lets the function update the table and write its logs.",
    "decision": "The role grants one action on one table.",
    "guardrail": "The function cannot read or delete items in the table."
  },
  {
    "id": "ddb",
    "x": 790,
    "y": 310,
    "provider": "AWS",
    "title": "crc-counter",
    "sub": "ADD visits :increment",
    "icon": "aws/dynamodb",
    "does": "The crc-counter table stores the count. Each visit adds one in a single atomic update.",
    "decision": "The table uses 5 read and 5 write units instead of on-demand capacity.",
    "guardrail": "Both stay well under the free allowance of 25 units each. Autoscaling is turned off."
  }
],
  edges: [
  {
    "d": "M180 140 H193 V73 H205"
  },
  {
    "d": "M180 140 H193 V208 H205"
  },
  {
    "d": "M370 73 L400 73"
  },
  {
    "d": "M565 73 L595 73"
  },
  {
    "d": "M760 73 L790 73"
  },
  {
    "d": "M872.5 106 L872.5 175"
  },
  {
    "d": "M872.5 241 L872.5 310",
    "label": "UpdateItem",
    "lx": 880.5,
    "ly": 279.5
  },
  {
    "d": "M370 208 L400 208"
  },
  {
    "d": "M565 208 L595 208"
  },
  {
    "d": "M760 208 L790 208",
    "dash": true
  },
  {
    "d": "M760 343 L790 343",
    "dash": true
  }
],
  lanes: [
  {
    "x": 205,
    "y": 24,
    "text": "Deliver the sites"
  },
  {
    "x": 205,
    "y": 159,
    "text": "Test and provision the backend"
  },
  {
    "x": 205,
    "y": 294,
    "text": "Cost guardrail"
  },
  {
    "x": 595,
    "y": 294,
    "text": "Least privilege at runtime"
  }
],
}

// change: standard follows the challenge as written, free-tier swaps the
// default service for one that never bills, upgraded is the certification.
// done: indexes into todos that are finished.
export const CRC_REQUIREMENTS = {
  layers: [
  "Front end",
  "Delivery",
  "Back end",
  "Automation"
],
  steps: [
  {
    "name": "Certification",
    "layer": 0,
    "change": "upgraded",
    "todos": [
      "Study for Solutions Architect",
      "Pass the exam in Nov 2026",
      "Apply IAM and cost lessons"
    ],
    "done": [
      0,
      1
    ]
  },
  {
    "name": "HTML",
    "layer": 0,
    "change": "standard",
    "todos": [
      "Serve the résumé on both domains",
      "Render both pages with React",
      "Add a spot for the visitor count"
    ]
  },
  {
    "name": "CSS",
    "layer": 0,
    "change": "standard",
    "todos": [
      "Keep the design tokens of each app",
      "Test both pages at 375px"
    ]
  },
  {
    "name": "JavaScript",
    "layer": 0,
    "change": "standard",
    "todos": [
      "Call the function URL from the page",
      "Count each browser once per day",
      "Show the shared total on both sites"
    ]
  },
  {
    "name": "Static website",
    "layer": 1,
    "change": "free-tier",
    "todos": [
      "Build both apps with Vite",
      "Host both sites on Pages",
      "Skip S3 storage and request fees"
    ]
  },
  {
    "name": "HTTPS",
    "layer": 1,
    "change": "free-tier",
    "todos": [
      "Turn on SSL for both domains",
      "Have Cloudflare renew the certs",
      "Drop CloudFront and ACM"
    ]
  },
  {
    "name": "DNS",
    "layer": 1,
    "change": "free-tier",
    "todos": [
      "Point both domains at Pages",
      "Keep the records in Cloudflare DNS",
      "Avoid Route 53's $0.50 a month"
    ]
  },
  {
    "name": "Database",
    "layer": 2,
    "change": "standard",
    "todos": [
      "Create the crc-counter table",
      "Set 5 read and 5 write units",
      "Count visits with an atomic ADD",
      "Keep autoscaling off"
    ]
  },
  {
    "name": "API",
    "layer": 2,
    "change": "free-tier",
    "todos": [
      "Expose it through a function URL",
      "Allow only the two sites in CORS",
      "Skip API Gateway's 12-month limit"
    ]
  },
  {
    "name": "Python",
    "layer": 2,
    "change": "standard",
    "todos": [
      "Write the handler in Python 3.13",
      "Allow only dynamodb:UpdateItem",
      "Return the new total to the page"
    ]
  },
  {
    "name": "Tests",
    "layer": 3,
    "change": "standard",
    "todos": [
      "Mock DynamoDB in pytest",
      "Run tests in CI before deploys",
      "Block the deploy when a test fails"
    ]
  },
  {
    "name": "Infrastructure as code",
    "layer": 3,
    "change": "standard",
    "todos": [
      "Write the backend in Terraform",
      "Keep state in S3 with a lock file",
      "Expire old state after 30 days"
    ]
  },
  {
    "name": "Source control",
    "layer": 3,
    "change": "standard",
    "todos": [
      "Keep everything in one repo",
      "Run only the workflow that changed"
    ]
  },
  {
    "name": "CI/CD back end",
    "layer": 3,
    "change": "standard",
    "todos": [
      "Sign in to AWS with OIDC",
      "Plan on every pull request",
      "Apply only from main"
    ]
  },
  {
    "name": "CI/CD front end",
    "layer": 3,
    "change": "free-tier",
    "todos": [
      "Build both apps in pages.yml",
      "Deploy to Pages with Wrangler",
      "Limit the Cloudflare token to Pages"
    ]
  },
  {
    "name": "Blog post",
    "layer": 3,
    "change": "standard",
    "todos": [
      "Write up the cost decisions",
      "Publish on dev.to or this portfolio"
    ]
  }
],
}

// layer indexes into CRC_REQUIREMENTS.layers and only picks the pill colour.
export const CRC_PHASES = [
  {
    "name": "Design",
    "layer": 1
  },
  {
    "name": "Certification",
    "layer": 0
  },
  {
    "name": "Cost guardrail",
    "layer": 2
  },
  {
    "name": "State and access",
    "layer": 3
  },
  {
    "name": "Terraform setup",
    "layer": 3
  },
  {
    "name": "Counter backend",
    "layer": 2
  },
  {
    "name": "Pipelines",
    "layer": 3
  },
  {
    "name": "Tests",
    "layer": 3
  },
  {
    "name": "Front end hook",
    "layer": 0
  },
  {
    "name": "Write-up",
    "layer": 3
  }
]

// One-time setup shown above the checklist.
export const CRC_BEFORE = [
  {
    "text": "Sign in to AWS with an admin profile",
    "why": "The one-time bootstrap needs admin rights. CI never uses this profile.",
    "commands": [
      "aws configure sso",
      "aws sts get-caller-identity"
    ]
  },
  {
    "text": "Install Terraform",
    "why": "CI pins 1.15.8, and versions.tf needs at least 1.11.",
    "commands": [
      "brew install hashicorp/tap/terraform",
      "terraform -version"
    ]
  },
  {
    "text": "Install Python 3.13",
    "why": "The Lambda runtime and the tests both use 3.13.",
    "commands": [
      "brew install python@3.13"
    ]
  },
  {
    "text": "Install Node 22",
    "why": "Both Vite apps build on Node 22 in CI.",
    "commands": [
      "brew install node@22"
    ]
  },
  {
    "text": "Install the GitHub CLI and sign in",
    "why": "The secret steps use gh.",
    "commands": [
      "brew install gh",
      "gh auth login"
    ]
  },
  {
    "text": "Sign in to Cloudflare with Wrangler",
    "why": "DNS for junhanshin.com already lives in Cloudflare.",
    "commands": [
      "npx wrangler login"
    ]
  },
  {
    "text": "Clone the repository",
    "commands": [
      "git clone https://github.com/ShinJunhan/junhanshin-portfolio.git",
      "cd junhanshin-portfolio"
    ]
  },
  {
    "text": "Open the project in VS Code",
    "why": "Install the HashiCorp Terraform and Python extensions first.",
    "commands": [
      "code ."
    ]
  }
]

// Index matters: buildProgress.done in projects.js refers to tasks by position.
//   title, doneWhen   `backticks` render as code
//   codeWritten       the Terraform or Python for this task is already in the repo
//   action, files     the one-line instruction and the files it touches
//   noFiles           where the work happens when no file changes
//   steps             what to do, with optional details, commands, code and why
//   key               the one-line takeaway
export const CRC_TASKS = [
  {
    "phase": 0,
    "title": "Write the cost-safe plan",
    "doneWhen": "Each replacement lists its cost reason.",
    "action": "Write cloud_resume_challenge_plan.md to price each step before building.",
    "files": [
      "cloud_resume_challenge_plan.md"
    ],
    "steps": [
      {
        "text": "Open the official challenge page",
        "details": [
          "Use the AWS version of the 16 steps"
        ],
        "why": "I followed the AWS version of the challenge."
      },
      {
        "text": "Make a table with one row per step",
        "details": [
          "Add columns for step, default service, and monthly cost"
        ],
        "why": "A single table let me compare every default service and its monthly cost."
      },
      {
        "text": "Look up the price of each default service",
        "details": [
          "Open the AWS pricing page for the service",
          "Note whether its free tier lasts 12 months or never ends"
        ],
        "why": "Some free tiers end after twelve months. Always Free services stay free."
      },
      {
        "text": "Pick a replacement for each service that can charge",
        "details": [
          "Use an Always Free AWS service first",
          "Use Cloudflare when AWS has no free option"
        ],
        "why": "I replaced each service that would start billing after the first year."
      },
      {
        "text": "Write the cost reason beside each replacement",
        "why": "These reasons later became the explanations on this page."
      }
    ],
    "key": "The build should never bill after a free tier ends."
  },
  {
    "phase": 0,
    "title": "Map the 16 challenge steps",
    "doneWhen": "Each step is marked Standard or Free-tier pick.",
    "action": "Add the 16 steps to projects.js to build the requirements board.",
    "files": [
      "apps/devops/src/data/projects.js"
    ],
    "steps": [
      {
        "text": "Copy the 16 step names into a list",
        "why": "Each step became one card on the requirements board."
      },
      {
        "text": "Put each step into one of four layers",
        "details": [
          "Front end, Delivery, Back end, and Automation"
        ],
        "why": "The four layers group the steps by where they run."
      },
      {
        "text": "Mark each step Standard or Free-tier pick",
        "why": "The label shows which steps changed to avoid a bill."
      },
      {
        "text": "Give the certification step the Upgraded label",
        "why": "The certification changed because I took a harder exam."
      }
    ],
    "key": "Ten steps follow the challenge as written, and six changed."
  },
  {
    "phase": 1,
    "title": "Pass AWS Solutions Architect – Associate",
    "doneWhen": "The certificate is issued.",
    "action": "Book and pass the AWS certification before building anything.",
    "noFiles": "No files. This step happens on the AWS Certification site.",
    "steps": [
      {
        "text": "Book the Solutions Architect – Associate exam",
        "why": "Associate is one level above Cloud Practitioner, and the challenge accepts both."
      },
      {
        "text": "Study IAM and cost design first",
        "why": "IAM and cost design came up again in almost every later step."
      },
      {
        "text": "Take the exam and pass it",
        "why": "I passed the exam in Nov 2026."
      },
      {
        "text": "Add the certification to the résumé",
        "why": "The certification sits on the résumé next to the finished project."
      }
    ],
    "key": "I took the Associate exam in place of Cloud Practitioner."
  },
  {
    "phase": 2,
    "title": "Create a $1 AWS Budgets alert",
    "doneWhen": "A test alert reaches the inbox.",
    "action": "Create a $1 budget in AWS Budgets to catch any charge.",
    "noFiles": "No files. This step happens in the AWS Billing console.",
    "steps": [
      {
        "text": "Open Billing and Cost Management in the AWS console",
        "why": "Budgets is part of the Billing and Cost Management console."
      },
      {
        "text": "Go to Budgets and choose Create budget",
        "why": "A customized budget lets me set the amount."
      },
      {
        "text": "Choose a customized cost budget",
        "details": [
          "Period: Monthly",
          "Amount: $1"
        ],
        "why": "A $1 limit catches a charge long before it grows."
      },
      {
        "text": "Add an alert at 100% of actual cost",
        "details": [
          "Send it to your email"
        ],
        "why": "This alert fires after money is spent."
      },
      {
        "text": "Add a second alert at 100% of forecasted cost",
        "why": "This alert fires before the month ends."
      },
      {
        "text": "Check that the budget shows on the list",
        "why": "The first two budgets in an account are free."
      }
    ],
    "key": "A $1 budget watches both actual and forecasted cost."
  },
  {
    "phase": 3,
    "title": "Bootstrap the state bucket and its lock file",
    "doneWhen": "The bucket exists with versioning on.",
    "codeWritten": true,
    "action": "Create infra/bootstrap and apply it once to make the state bucket.",
    "files": [
      "infra/bootstrap/main.tf",
      "infra/bootstrap/variables.tf",
      "infra/bootstrap/outputs.tf",
      ".gitignore"
    ],
    "steps": [
      {
        "text": "Create the bootstrap folder inside infra",
        "details": [
          "In the VS Code Explorer, create infra, then bootstrap inside it"
        ],
        "commands": [
          "mkdir -p infra/bootstrap"
        ],
        "why": "The bootstrap stores its state on the laptop and stays apart from the main configuration."
      },
      {
        "text": "Create main.tf inside bootstrap",
        "commands": [
          "touch infra/bootstrap/main.tf"
        ],
        "why": "This file holds the bucket and the deploy role."
      },
      {
        "text": "Add the Terraform version and the AWS provider",
        "code": [
          "terraform {",
          "  required_version = \">= 1.11\"",
          "  required_providers {",
          "    aws = {",
          "      source  = \"hashicorp/aws\"",
          "      version = \"~> 6.0\"",
          "    }",
          "  }",
          "}",
          "",
          "provider \"aws\" {",
          "  region = var.aws_region",
          "}"
        ],
        "why": "Pinning the provider keeps every plan reading the same way."
      },
      {
        "text": "Create variables.tf inside bootstrap",
        "commands": [
          "touch infra/bootstrap/variables.tf"
        ],
        "code": [
          "variable \"aws_region\" {",
          "  type    = string",
          "  default = \"us-east-1\"",
          "}",
          "",
          "variable \"state_bucket_name\" {",
          "  type = string",
          "}"
        ],
        "why": "The bucket name comes in at apply time and never sits in the code."
      },
      {
        "text": "Add the state bucket",
        "code": [
          "resource \"aws_s3_bucket\" \"state\" {",
          "  bucket = var.state_bucket_name",
          "}"
        ],
        "why": "Every later plan and apply reads its state from this bucket."
      },
      {
        "text": "Turn on versioning",
        "code": [
          "resource \"aws_s3_bucket_versioning\" \"state\" {",
          "  bucket = aws_s3_bucket.state.id",
          "  versioning_configuration {",
          "    status = \"Enabled\"",
          "  }",
          "}"
        ],
        "why": "A bad apply stays recoverable while the previous version still exists."
      },
      {
        "text": "Encrypt the bucket and block public access",
        "code": [
          "resource \"aws_s3_bucket_server_side_encryption_configuration\" \"state\" {",
          "  bucket = aws_s3_bucket.state.id",
          "  rule {",
          "    apply_server_side_encryption_by_default {",
          "      sse_algorithm = \"AES256\"",
          "    }",
          "  }",
          "}",
          "",
          "resource \"aws_s3_bucket_public_access_block\" \"state\" {",
          "  bucket                  = aws_s3_bucket.state.id",
          "  block_public_acls       = true",
          "  block_public_policy     = true",
          "  ignore_public_acls      = true",
          "  restrict_public_buckets = true",
          "}"
        ],
        "why": "State files can contain account IDs and ARNs."
      },
      {
        "text": "Expire old versions after 30 days",
        "code": [
          "resource \"aws_s3_bucket_lifecycle_configuration\" \"state\" {",
          "  bucket = aws_s3_bucket.state.id",
          "  rule {",
          "    id     = \"expire-noncurrent-state\"",
          "    status = \"Enabled\"",
          "    filter {}",
          "    noncurrent_version_expiration {",
          "      noncurrent_days = 30",
          "    }",
          "  }",
          "}"
        ],
        "why": "Old versions would otherwise pile up and slowly cost money."
      },
      {
        "text": "Create outputs.tf inside bootstrap",
        "commands": [
          "touch infra/bootstrap/outputs.tf"
        ],
        "code": [
          "output \"state_bucket\" {",
          "  value = aws_s3_bucket.state.id",
          "}"
        ],
        "why": "The next steps and the GitHub secret both need the bucket name."
      },
      {
        "text": "Apply the bootstrap once from the laptop",
        "details": [
          "Use the admin profile from Before starting"
        ],
        "commands": [
          "terraform -chdir=infra/bootstrap init",
          "terraform -chdir=infra/bootstrap apply -var state_bucket_name=YOUR_BUCKET"
        ],
        "why": "S3 bucket names must be unique across every AWS account."
      },
      {
        "text": "Keep the local state file out of Git",
        "code": [
          "*.tfstate",
          "*.tfstate.backup"
        ],
        "why": "These lines go in .gitignore at the repository root."
      }
    ],
    "key": "A versioned bucket holds the state, and the native S3 lock file replaces a DynamoDB lock table."
  },
  {
    "phase": 3,
    "title": "Create the GitHub OIDC provider",
    "doneWhen": "The provider for token.actions.githubusercontent.com appears in IAM.",
    "codeWritten": true,
    "action": "Edit the bootstrap to add the GitHub OIDC provider.",
    "files": [
      "infra/bootstrap/main.tf",
      "infra/bootstrap/variables.tf"
    ],
    "steps": [
      {
        "text": "Check whether the account already has a GitHub provider",
        "commands": [
          "aws iam list-open-id-connect-providers"
        ],
        "why": "An AWS account can hold only one provider per issuer."
      },
      {
        "text": "Add the switch to bootstrap/variables.tf",
        "code": [
          "variable \"create_oidc_provider\" {",
          "  type    = bool",
          "  default = true",
          "}",
          "",
          "variable \"existing_oidc_provider_arn\" {",
          "  type    = string",
          "  default = null",
          "}"
        ],
        "why": "Reusing an existing provider avoids an EntityAlreadyExists error."
      },
      {
        "text": "Add the provider to bootstrap/main.tf",
        "code": [
          "resource \"aws_iam_openid_connect_provider\" \"github\" {",
          "  count          = var.create_oidc_provider ? 1 : 0",
          "  url            = \"https://token.actions.githubusercontent.com\"",
          "  client_id_list = [\"sts.amazonaws.com\"]",
          "}"
        ],
        "why": "The audience marks every token as meant for STS."
      },
      {
        "text": "Leave thumbprint_list out",
        "why": "AWS checks the GitHub certificate against its own trusted list."
      },
      {
        "text": "Pick the provider ARN in one place",
        "code": [
          "data \"aws_caller_identity\" \"current\" {}",
          "",
          "locals {",
          "  oidc_provider_arn = var.create_oidc_provider ? aws_iam_openid_connect_provider.github[0].arn : var.existing_oidc_provider_arn",
          "  account_id        = data.aws_caller_identity.current.account_id",
          "}"
        ],
        "why": "The trust policy and the deploy policy both read these locals."
      },
      {
        "text": "Apply the bootstrap",
        "commands": [
          "terraform -chdir=infra/bootstrap apply -var state_bucket_name=YOUR_BUCKET"
        ],
        "why": "The apply creates the provider in the account."
      }
    ],
    "key": "GitHub Actions signs in with short-lived tokens, and the repository stores no AWS keys."
  },
  {
    "phase": 3,
    "title": "Trust only main and pull requests",
    "doneWhen": "A run from another branch fails to assume the role.",
    "codeWritten": true,
    "action": "Edit the bootstrap to create the deploy role and its trust policy.",
    "files": [
      "infra/bootstrap/main.tf",
      "infra/bootstrap/variables.tf",
      "infra/bootstrap/outputs.tf"
    ],
    "steps": [
      {
        "text": "Add the repository and the prefix to bootstrap/variables.tf",
        "code": [
          "variable \"github_repo\" {",
          "  type    = string",
          "  default = \"ShinJunhan/junhanshin-portfolio\"",
          "}",
          "",
          "variable \"name_prefix\" {",
          "  type    = string",
          "  default = \"crc\"",
          "}"
        ],
        "why": "The trust policy names this one repository."
      },
      {
        "text": "Write the trust policy in bootstrap/main.tf",
        "details": [
          "Allow sts:AssumeRoleWithWebIdentity from the OIDC provider",
          "Require the audience sts.amazonaws.com"
        ],
        "why": "The check rejects tokens meant for other services."
      },
      {
        "text": "Allow only two subjects with StringEquals",
        "code": [
          "\"repo:ShinJunhan/junhanshin-portfolio:ref:refs/heads/main\",",
          "\"repo:ShinJunhan/junhanshin-portfolio:pull_request\","
        ],
        "why": "Pushes to main run the apply. Pull requests only run the plan."
      },
      {
        "text": "Create the deploy role",
        "code": [
          "resource \"aws_iam_role\" \"deploy\" {",
          "  name               = \"${var.name_prefix}-github-deploy\"",
          "  assume_role_policy = data.aws_iam_policy_document.deploy_trust.json",
          "}"
        ],
        "why": "A pull request from a fork never receives a token."
      },
      {
        "text": "Output the role ARN",
        "code": [
          "output \"deploy_role_arn\" {",
          "  value = aws_iam_role.deploy.arn",
          "}"
        ],
        "why": "The workflow reads the role ARN from a secret."
      },
      {
        "text": "Apply and save the ARN as a secret",
        "commands": [
          "terraform -chdir=infra/bootstrap apply -var state_bucket_name=YOUR_BUCKET",
          "gh secret set AWS_DEPLOY_ROLE_ARN --body \"$(terraform -chdir=infra/bootstrap output -raw deploy_role_arn)\""
        ],
        "why": "The apply updates the trust policy in AWS."
      }
    ],
    "key": "Only pushes to main and pull requests from this repository can use the role."
  },
  {
    "phase": 3,
    "title": "Write the deploy policy with `iam:PassRole` on one role",
    "doneWhen": "No AccessDenied error appears during an apply.",
    "codeWritten": true,
    "action": "Create deploy_policy.tf to list what CI is allowed to change.",
    "files": [
      "infra/bootstrap/deploy_policy.tf"
    ],
    "steps": [
      {
        "text": "Create deploy_policy.tf inside bootstrap",
        "commands": [
          "touch infra/bootstrap/deploy_policy.tf"
        ],
        "why": "Every permission for the deploy role lives in this file."
      },
      {
        "text": "Build the ARNs of the counter resources in locals",
        "code": [
          "table_arn     = \"arn:aws:dynamodb:${var.aws_region}:${local.account_id}:table/${var.name_prefix}-counter\"",
          "function_arn  = \"arn:aws:lambda:${var.aws_region}:${local.account_id}:function:${var.name_prefix}-counter\"",
          "exec_role_arn = \"arn:aws:iam::${local.account_id}:role/${var.name_prefix}-counter-exec\""
        ],
        "why": "The resources do not exist yet. Their names are known in advance."
      },
      {
        "text": "Allow the state bucket",
        "details": [
          "s3:ListBucket on the bucket",
          "s3:GetObject, s3:PutObject, and s3:DeleteObject on its objects"
        ],
        "why": "CI reads and writes the state file and its lock file."
      },
      {
        "text": "Allow the table and the function",
        "details": [
          "DynamoDB actions on table_arn only",
          "Lambda actions on function_arn only"
        ],
        "why": "Exact ARNs keep CI away from every other resource."
      },
      {
        "text": "Allow iam:PassRole on the execution role only",
        "code": [
          "actions   = [\"iam:PassRole\"]",
          "resources = [local.exec_role_arn]"
        ],
        "why": "CI can pass only the counter’s own role."
      },
      {
        "text": "Attach the policy to the deploy role",
        "code": [
          "resource \"aws_iam_role_policy\" \"deploy\" {",
          "  role   = aws_iam_role.deploy.id",
          "  policy = data.aws_iam_policy_document.deploy.json",
          "}"
        ],
        "why": "The role gets exactly these permissions and nothing else."
      },
      {
        "text": "Apply the bootstrap",
        "commands": [
          "terraform -chdir=infra/bootstrap apply -var state_bucket_name=YOUR_BUCKET"
        ],
        "why": "An AccessDenied error later means a permission is missing here."
      }
    ],
    "key": "I wrote the deploy policy by hand and scoped it to exact ARNs."
  },
  {
    "phase": 4,
    "title": "Set up the providers and the remote state",
    "doneWhen": "terraform init connects to the state bucket.",
    "codeWritten": true,
    "action": "Create versions.tf and variables.tf and connect to the state bucket.",
    "files": [
      "infra/versions.tf",
      "infra/variables.tf",
      "infra/backend.hcl"
    ],
    "steps": [
      {
        "text": "Create versions.tf inside infra",
        "commands": [
          "touch infra/versions.tf"
        ],
        "why": "This file pins Terraform and connects to the state bucket."
      },
      {
        "text": "Pin Terraform and the providers",
        "code": [
          "terraform {",
          "  required_version = \">= 1.11\"",
          "  required_providers {",
          "    aws     = { source = \"hashicorp/aws\", version = \"~> 6.0\" }",
          "    archive = { source = \"hashicorp/archive\", version = \"~> 2.4\" }",
          "  }"
        ],
        "why": "The archive provider zips the handler later."
      },
      {
        "text": "Point the backend at S3 with a lock file",
        "code": [
          "  backend \"s3\" {",
          "    key          = \"cloud-resume-challenge/counter.tfstate\"",
          "    region       = \"us-east-1\"",
          "    encrypt      = true",
          "    use_lockfile = true",
          "  }",
          "}"
        ],
        "why": "The bucket name stays out of the code. The lock file replaces a DynamoDB lock table."
      },
      {
        "text": "Add the AWS provider with default tags",
        "code": [
          "provider \"aws\" {",
          "  region = var.aws_region",
          "  default_tags {",
          "    tags = { Project = \"cloud-resume-challenge\", ManagedBy = \"terraform\" }",
          "  }",
          "}"
        ],
        "why": "Every resource gets the same tags without repeating them."
      },
      {
        "text": "Create variables.tf inside infra",
        "commands": [
          "touch infra/variables.tf"
        ],
        "code": [
          "variable \"aws_region\" {",
          "  type    = string",
          "  default = \"us-east-1\"",
          "}",
          "",
          "variable \"name_prefix\" {",
          "  type    = string",
          "  default = \"crc\"",
          "}"
        ],
        "why": "This file holds the settings that the other files read."
      },
      {
        "text": "Create backend.hcl from the example",
        "details": [
          "Set bucket to the state_bucket output"
        ],
        "commands": [
          "cp infra/backend.hcl.example infra/backend.hcl"
        ],
        "why": "Git ignores backend.hcl. The bucket name stays out of the public repository."
      },
      {
        "text": "Connect to the state",
        "commands": [
          "terraform -chdir=infra init -backend-config=backend.hcl"
        ],
        "why": "init downloads the providers and connects to the bucket."
      }
    ],
    "key": "Every later plan reads its state from the bucket with a lock file."
  },
  {
    "phase": 4,
    "title": "Pass format and validation",
    "doneWhen": "Both commands exit with code 0.",
    "action": "Run fmt and validate to catch mistakes before CI does.",
    "noFiles": "No new files. Both checks run on the existing Terraform.",
    "steps": [
      {
        "text": "Fix the formatting",
        "commands": [
          "terraform fmt -recursive infra"
        ],
        "why": "fmt fixes the spacing to the standard style."
      },
      {
        "text": "Validate the main configuration",
        "commands": [
          "terraform -chdir=infra validate"
        ],
        "why": "validate checks the syntax and every reference."
      },
      {
        "text": "Run the same check CI runs",
        "details": [
          "It should print nothing"
        ],
        "commands": [
          "terraform fmt -check -recursive infra"
        ],
        "why": "CI fails when this command prints a file name."
      },
      {
        "text": "Fix any file either command names",
        "why": "Fixing problems locally keeps the pull request clean."
      }
    ],
    "key": "CI runs the same two checks before every plan."
  },
  {
    "phase": 5,
    "title": "Create the `crc-counter` table at 5 read and 5 write units",
    "doneWhen": "Autoscaling is off and billing mode is provisioned.",
    "codeWritten": true,
    "action": "Define the table that stores the visitor count.",
    "files": [
      "infra/variables.tf",
      "infra/dynamodb.tf"
    ],
    "steps": [
      {
        "text": "Add counter_id to infra/variables.tf",
        "code": [
          "variable \"counter_id\" {",
          "  type    = string",
          "  default = \"site\"",
          "}"
        ],
        "why": "The counter ID names the one item in the table."
      },
      {
        "text": "Create dynamodb.tf inside infra",
        "commands": [
          "touch infra/dynamodb.tf"
        ],
        "why": "Each AWS service gets its own file."
      },
      {
        "text": "Add the table resource",
        "code": [
          "resource \"aws_dynamodb_table\" \"counter\" {",
          "  name         = \"${var.name_prefix}-counter\"",
          "  billing_mode = \"PROVISIONED\"",
          "  hash_key     = \"id\""
        ],
        "why": "The name becomes crc-counter. Provisioned mode keeps the cost fixed."
      },
      {
        "text": "Set 5 read and 5 write units",
        "code": [
          "  read_capacity  = 5",
          "  write_capacity = 5"
        ],
        "why": "Five and five stay inside the Always Free limit of 25."
      },
      {
        "text": "Declare id as a string attribute",
        "code": [
          "  attribute {",
          "    name = \"id\"",
          "    type = \"S\"",
          "  }"
        ],
        "why": "DynamoDB only needs the type of the key attribute."
      },
      {
        "text": "Turn off point-in-time recovery",
        "code": [
          "  point_in_time_recovery {",
          "    enabled = false",
          "  }"
        ],
        "why": "Point-in-time recovery bills per GB, and this table only holds one number."
      },
      {
        "text": "Protect the table and close the block",
        "code": [
          "  lifecycle {",
          "    prevent_destroy = true",
          "  }",
          "}"
        ],
        "why": "With prevent_destroy, Terraform refuses any plan that deletes the table."
      },
      {
        "text": "Format the files",
        "commands": [
          "terraform fmt infra"
        ],
        "why": "fmt lines up the spacing before anything is committed."
      }
    ],
    "key": "Provisioned capacity with autoscaling off keeps the table free."
  },
  {
    "phase": 5,
    "title": "Write the Python 3.13 handler with an atomic `ADD`",
    "doneWhen": "Each run returns the new total.",
    "codeWritten": true,
    "action": "Create handler.py and the Terraform that deploys it.",
    "files": [
      "backend/functions/counter/handler.py",
      "infra/iam.tf",
      "infra/lambda.tf"
    ],
    "steps": [
      {
        "text": "Create the backend/functions/counter folders",
        "details": [
          "In the Explorer, create backend, then functions, then counter"
        ],
        "commands": [
          "mkdir -p backend/functions/counter"
        ],
        "why": "The folder path matches what lambda.tf zips later."
      },
      {
        "text": "Create handler.py inside counter",
        "commands": [
          "touch backend/functions/counter/handler.py"
        ],
        "why": "Lambda runs this one file."
      },
      {
        "text": "Import the libraries",
        "code": [
          "import json",
          "import logging",
          "import os",
          "",
          "import boto3",
          "from botocore.exceptions import ClientError"
        ],
        "why": "boto3 ships with the Lambda runtime. Nothing extra needs installing."
      },
      {
        "text": "Set up the logger",
        "code": [
          "LOGGER = logging.getLogger()",
          "LOGGER.setLevel(logging.INFO)"
        ],
        "why": "Log lines go to CloudWatch."
      },
      {
        "text": "Read the settings from the environment",
        "code": [
          "TABLE_NAME = os.environ[\"TABLE_NAME\"]",
          "COUNTER_ID = os.environ.get(\"COUNTER_ID\", \"site\")"
        ],
        "why": "Terraform sets these values on the function. The code never hardcodes them."
      },
      {
        "text": "Create the table client outside the handler",
        "code": [
          "_TABLE = boto3.resource(\"dynamodb\").Table(TABLE_NAME)"
        ],
        "why": "Creating the client once lets warm calls reuse the same connection."
      },
      {
        "text": "Add the response headers",
        "code": [
          "_HEADERS = {",
          "    \"Content-Type\": \"application/json\",",
          "    \"Cache-Control\": \"no-store\",",
          "}"
        ],
        "why": "no-store stops the browser from showing a cached count."
      },
      {
        "text": "Write a helper that builds each response",
        "code": [
          "def _response(status, payload):",
          "    return {\"statusCode\": status, \"headers\": _HEADERS, \"body\": json.dumps(payload)}"
        ],
        "why": "Every reply goes through one place."
      },
      {
        "text": "Write the handler with the atomic ADD",
        "code": [
          "def lambda_handler(event, context):",
          "    try:",
          "        result = _TABLE.update_item(",
          "            Key={\"id\": COUNTER_ID},",
          "            UpdateExpression=\"ADD visits :increment\",",
          "            ExpressionAttributeValues={\":increment\": 1},",
          "            ReturnValues=\"UPDATED_NEW\",",
          "        )"
        ],
        "why": "ADD increments the value inside DynamoDB. Two visits at the same time each add one."
      },
      {
        "text": "Return a 500 when DynamoDB fails",
        "code": [
          "    except ClientError:",
          "        LOGGER.exception(\"update_item failed against table %s\", TABLE_NAME)",
          "        return _response(500, {\"error\": \"counter unavailable\"})"
        ],
        "why": "The browser receives only a short message. The full error goes to CloudWatch."
      },
      {
        "text": "Return the new total",
        "code": [
          "    return _response(200, {\"visits\": int(result[\"Attributes\"][\"visits\"])})"
        ],
        "why": "The first call ever creates the item and returns 1."
      },
      {
        "text": "Create iam.tf inside infra for the execution role",
        "details": [
          "Allow only dynamodb:UpdateItem on the table",
          "Allow logs:CreateLogStream and logs:PutLogEvents on the log group"
        ],
        "commands": [
          "touch infra/iam.tf"
        ],
        "why": "The function can update the table and write logs. It cannot read or delete anything."
      },
      {
        "text": "Create lambda.tf inside infra",
        "commands": [
          "touch infra/lambda.tf"
        ],
        "why": "This file holds the function and its URL."
      },
      {
        "text": "Zip the handler with archive_file",
        "code": [
          "data \"archive_file\" \"counter\" {",
          "  type        = \"zip\"",
          "  source_file = \"${path.module}/../backend/functions/counter/handler.py\"",
          "  output_path = \"${path.module}/build/counter.zip\"",
          "}"
        ],
        "why": "Terraform builds the zip from the source file. A code change redeploys the function."
      },
      {
        "text": "Add the function on Python 3.13 and arm64",
        "code": [
          "resource \"aws_lambda_function\" \"counter\" {",
          "  function_name    = \"${var.name_prefix}-counter\"",
          "  role             = aws_iam_role.counter.arn",
          "  handler          = \"handler.lambda_handler\"",
          "  runtime          = \"python3.13\"",
          "  architectures    = [\"arm64\"]",
          "  filename         = data.archive_file.counter.output_path",
          "  source_code_hash = data.archive_file.counter.output_base64sha256"
        ],
        "why": "arm64 costs less per GB-second than x86. The free tier goes further."
      },
      {
        "text": "Pass the table name to the function",
        "code": [
          "  environment {",
          "    variables = {",
          "      TABLE_NAME = aws_dynamodb_table.counter.name",
          "      COUNTER_ID = var.counter_id",
          "    }",
          "  }",
          "}"
        ],
        "why": "The handler reads these two values when it starts."
      },
      {
        "text": "Add a public function URL",
        "code": [
          "resource \"aws_lambda_function_url\" \"counter\" {",
          "  function_name      = aws_lambda_function.counter.function_name",
          "  authorization_type = \"NONE\"",
          "}"
        ],
        "why": "Browser JavaScript cannot sign AWS requests. The concurrency cap protects the public URL."
      }
    ],
    "key": "One atomic ADD keeps two visits from overwriting each other."
  },
  {
    "phase": 5,
    "title": "Set log retention to 14 days",
    "doneWhen": "The log group shows a 14-day expiry.",
    "codeWritten": true,
    "action": "Edit three files to delete old logs after 14 days.",
    "files": [
      "infra/variables.tf",
      "infra/lambda.tf",
      "infra/iam.tf"
    ],
    "steps": [
      {
        "text": "Add log_retention_days to variables.tf",
        "code": [
          "variable \"log_retention_days\" {",
          "  type    = number",
          "  default = 14",
          "}"
        ],
        "why": "Lambda keeps logs forever by default."
      },
      {
        "text": "Add the log group to lambda.tf",
        "code": [
          "resource \"aws_cloudwatch_log_group\" \"counter\" {",
          "  name              = \"/aws/lambda/${var.name_prefix}-counter\"",
          "  retention_in_days = var.log_retention_days",
          "}"
        ],
        "why": "The name must match the path Lambda writes to."
      },
      {
        "text": "Make the function wait for the group",
        "code": [
          "  depends_on = [aws_cloudwatch_log_group.counter]"
        ],
        "why": "Otherwise Lambda creates its own group with no limit first."
      },
      {
        "text": "Limit the log permissions in iam.tf",
        "details": [
          "Allow logs:CreateLogStream and logs:PutLogEvents",
          "Leave logs:CreateLogGroup out"
        ],
        "why": "The function can write logs. It cannot create a group that keeps logs forever."
      }
    ],
    "key": "Terraform owns the log group, and the function can only write to it."
  },
  {
    "phase": 5,
    "title": "Reserve a concurrency of 5",
    "doneWhen": "A burst past five calls returns 429.",
    "codeWritten": true,
    "action": "Edit two files to cap the counter at five copies.",
    "files": [
      "infra/variables.tf",
      "infra/lambda.tf"
    ],
    "steps": [
      {
        "text": "Add reserved_concurrency to variables.tf",
        "code": [
          "variable \"reserved_concurrency\" {",
          "  type    = number",
          "  default = 5",
          "}"
        ],
        "why": "Keeping the number in one variable makes it easy to change."
      },
      {
        "text": "Set the cap on the function in lambda.tf",
        "code": [
          "  reserved_concurrent_executions = var.reserved_concurrency"
        ],
        "why": "Lambda never runs more than five copies at once."
      },
      {
        "text": "Set the memory and the timeout",
        "code": [
          "  memory_size = 128",
          "  timeout     = 5"
        ],
        "why": "128 MB and five seconds are enough for one DynamoDB call."
      },
      {
        "text": "Send a burst and count the replies",
        "commands": [
          "seq 50 | xargs -P50 -I{} curl -s -o /dev/null -w \"%{http_code}\\n\" \"$COUNTER_URL\" | sort | uniq -c"
        ],
        "why": "Calls over the cap return a 429 and cost nothing."
      }
    ],
    "key": "The URL is public, and a cap of 5 protects both the count and the bill."
  },
  {
    "phase": 5,
    "title": "Allow both résumé sites in the function URL CORS list",
    "doneWhen": "Both sites can read the response.",
    "action": "Edit two files to let both résumé sites read the count.",
    "files": [
      "infra/variables.tf",
      "infra/lambda.tf"
    ],
    "steps": [
      {
        "text": "Open infra/variables.tf",
        "why": "All settings live in this one file."
      },
      {
        "text": "Add the allowed_origins variable",
        "code": [
          "variable \"allowed_origins\" {",
          "  type = list(string)",
          "  default = [",
          "    \"https://junhanshin.com\",",
          "    \"https://www.junhanshin.com\",",
          "    \"https://devops.junhanshin.com\",",
          "  ]",
          "}"
        ],
        "why": "Function URL CORS needs exact origins. A wildcard would allow every site."
      },
      {
        "text": "Open infra/lambda.tf and find the function URL",
        "why": "The URL resource sits at the bottom of the file."
      },
      {
        "text": "Add a cors block inside the function URL",
        "code": [
          "  cors {",
          "    allow_origins     = var.allowed_origins",
          "    allow_methods     = [\"GET\"]",
          "    allow_credentials = false",
          "    max_age           = 86400",
          "  }"
        ],
        "why": "The page only reads the count. max_age lets the browser cache the CORS check for a day."
      }
    ],
    "key": "CORS limits browsers. The concurrency cap limits everything else."
  },
  {
    "phase": 5,
    "title": "Apply and call the URL twice",
    "doneWhen": "The second count is one higher than the first.",
    "action": "Add the URL output, apply once, and test the live backend.",
    "files": [
      "infra/outputs.tf"
    ],
    "steps": [
      {
        "text": "Create outputs.tf inside infra",
        "commands": [
          "touch infra/outputs.tf"
        ],
        "code": [
          "output \"counter_url\" {",
          "  value = aws_lambda_function_url.counter.function_url",
          "}"
        ],
        "why": "Terraform prints the URL after every apply."
      },
      {
        "text": "Apply everything from the laptop",
        "details": [
          "The admin profile from Before starting works here"
        ],
        "commands": [
          "terraform -chdir=infra apply"
        ],
        "why": "CI takes over the applies once the pipelines exist."
      },
      {
        "text": "Save the URL in a shell variable",
        "commands": [
          "export COUNTER_URL=$(terraform -chdir=infra output -raw counter_url)"
        ],
        "why": "The next commands read this variable."
      },
      {
        "text": "Call the URL once",
        "commands": [
          "curl -s \"$COUNTER_URL\""
        ],
        "why": "The reply looks like {\"visits\": 41}."
      },
      {
        "text": "Call it a second time",
        "commands": [
          "curl -s \"$COUNTER_URL\""
        ],
        "why": "The second call should add exactly one."
      },
      {
        "text": "Compare the two numbers",
        "why": "A difference of one proves the URL, the function, and the table work together."
      },
      {
        "text": "Check the CORS header",
        "commands": [
          "curl -s -D - -o /dev/null -H \"Origin: https://devops.junhanshin.com\" \"$COUNTER_URL\""
        ],
        "why": "The reply should include access-control-allow-origin for the devops site."
      },
      {
        "text": "Confirm the concurrency cap",
        "commands": [
          "aws lambda get-function-concurrency --function-name crc-counter"
        ],
        "why": "This command reads the live setting back from AWS."
      },
      {
        "text": "Check the log retention",
        "commands": [
          "aws logs describe-log-groups --log-group-name-prefix /aws/lambda/crc-counter --query \"logGroups[0].retentionInDays\""
        ],
        "why": "The command should print 14."
      }
    ],
    "key": "Each curl call should add exactly one to the count."
  },
  {
    "phase": 6,
    "title": "Plan on pull requests and apply on main in `infra.yml`",
    "doneWhen": "A pull request shows a plan and changes nothing.",
    "codeWritten": true,
    "action": "Create infra.yml to plan on pull requests and apply on main.",
    "files": [
      ".github/workflows/infra.yml"
    ],
    "steps": [
      {
        "text": "Create the workflows folder and infra.yml",
        "details": [
          "In the Explorer, create .github, then workflows inside it"
        ],
        "commands": [
          "mkdir -p .github/workflows",
          "touch .github/workflows/infra.yml"
        ],
        "why": "GitHub runs every file in this folder as a workflow."
      },
      {
        "text": "Name the workflow and set the triggers",
        "code": [
          "name: infra",
          "on:",
          "  pull_request:",
          "    paths: [\"infra/**\", \"backend/functions/**\"]",
          "  push:",
          "    branches: [main]",
          "    paths: [\"infra/**\", \"backend/functions/**\"]"
        ],
        "why": "Front end changes do not start this workflow."
      },
      {
        "text": "Allow the OIDC token",
        "code": [
          "permissions:",
          "  id-token: write",
          "  contents: read"
        ],
        "why": "id-token: write lets the job request a token for AWS."
      },
      {
        "text": "Stop two applies from running at once",
        "code": [
          "concurrency:",
          "  group: infra-${{ github.ref }}",
          "  cancel-in-progress: false"
        ],
        "why": "Two applies against one state file would fight over the lock."
      },
      {
        "text": "Run every step inside infra",
        "code": [
          "defaults:",
          "  run:",
          "    working-directory: infra"
        ],
        "why": "Each command runs from the Terraform folder."
      },
      {
        "text": "Check out the code and assume the deploy role",
        "code": [
          "jobs:",
          "  terraform:",
          "    runs-on: ubuntu-latest",
          "    steps:",
          "      - uses: actions/checkout@v4",
          "      - uses: aws-actions/configure-aws-credentials@v4",
          "        with:",
          "          role-to-assume: ${{ secrets.AWS_DEPLOY_ROLE_ARN }}",
          "          aws-region: us-east-1"
        ],
        "why": "The job signs in with a short-lived token and no stored key."
      },
      {
        "text": "Install a pinned Terraform",
        "code": [
          "      - uses: hashicorp/setup-terraform@v3",
          "        with:",
          "          terraform_version: 1.15.8",
          "          terraform_wrapper: false"
        ],
        "why": "A pinned version keeps every plan reading the same way."
      },
      {
        "text": "Check the format, then init and validate",
        "code": [
          "      - run: terraform fmt -check -recursive",
          "      - run: terraform init -input=false -backend-config=\"bucket=${{ secrets.TF_STATE_BUCKET }}\"",
          "      - run: terraform validate -no-color"
        ],
        "why": "The bucket name comes from a secret at run time."
      },
      {
        "text": "Save the plan to a file",
        "code": [
          "      - run: terraform plan -input=false -no-color -out=tfplan"
        ],
        "why": "The apply later uses exactly this plan."
      },
      {
        "text": "Apply only on a push to main",
        "code": [
          "      - if: github.event_name == 'push' && github.ref == 'refs/heads/main'",
          "        run: terraform apply -input=false -auto-approve tfplan"
        ],
        "why": "Pull requests stop after the plan."
      },
      {
        "text": "Save the bucket name as a secret",
        "commands": [
          "gh secret set TF_STATE_BUCKET --body \"YOUR_BUCKET\""
        ],
        "why": "The role ARN secret already exists from the trust step."
      }
    ],
    "key": "Pull requests get a plan, and only main applies it."
  },
  {
    "phase": 6,
    "title": "Limit the Cloudflare API token to Pages",
    "doneWhen": "The token cannot edit DNS.",
    "action": "Create a Cloudflare token that can only deploy Pages.",
    "noFiles": "No files. This step happens in the Cloudflare dashboard and GitHub secrets.",
    "steps": [
      {
        "text": "Create a custom API token",
        "details": [
          "Cloudflare dashboard, then My Profile, then API Tokens"
        ],
        "why": "A custom token can carry a single permission."
      },
      {
        "text": "Give it one permission",
        "details": [
          "Account, Cloudflare Pages, Edit"
        ],
        "why": "Pages Edit allows deploys and nothing else."
      },
      {
        "text": "Limit it to your own account",
        "why": "A leaked token cannot reach any other account."
      },
      {
        "text": "Check that the token works",
        "commands": [
          "curl -s -H \"Authorization: Bearer $CF_TOKEN\" https://api.cloudflare.com/client/v4/user/tokens/verify"
        ],
        "why": "This request confirms the token is active."
      },
      {
        "text": "Save it and the account ID as secrets",
        "commands": [
          "gh secret set CLOUDFLARE_API_TOKEN",
          "gh secret set CLOUDFLARE_ACCOUNT_ID"
        ],
        "why": "The workflow reads both values from secrets."
      }
    ],
    "key": "The token can deploy to Pages and cannot change DNS."
  },
  {
    "phase": 6,
    "title": "Build both apps and deploy with Wrangler in `pages.yml`",
    "doneWhen": "Both sites update after a push to main.",
    "codeWritten": true,
    "action": "Create pages.yml to build both sites and deploy them.",
    "files": [
      ".github/workflows/pages.yml"
    ],
    "steps": [
      {
        "text": "Create pages.yml in the workflows folder",
        "commands": [
          "touch .github/workflows/pages.yml"
        ],
        "why": "One workflow ships both sites."
      },
      {
        "text": "Set the triggers",
        "code": [
          "name: pages",
          "on:",
          "  push:",
          "    branches: [main]",
          "    paths: [\"apps/**\"]",
          "  workflow_dispatch:"
        ],
        "why": "Only changes under apps start a deploy. workflow_dispatch allows a manual run."
      },
      {
        "text": "Keep the permissions read-only",
        "code": [
          "permissions:",
          "  contents: read"
        ],
        "why": "This workflow never writes back to the repository."
      },
      {
        "text": "Build each app in a matrix",
        "code": [
          "jobs:",
          "  deploy:",
          "    runs-on: ubuntu-latest",
          "    strategy:",
          "      fail-fast: false",
          "      matrix:",
          "        include:",
          "          - { app: root, project: junhanshin-root }",
          "          - { app: devops, project: junhanshin-devops }"
        ],
        "why": "One failing app does not cancel the other deploy."
      },
      {
        "text": "Install Node 22 and the exact packages",
        "code": [
          "    steps:",
          "      - uses: actions/checkout@v4",
          "      - uses: actions/setup-node@v4",
          "        with: { node-version: 22, cache: npm, cache-dependency-path: apps/${{ matrix.app }}/package-lock.json }",
          "      - run: npm ci",
          "        working-directory: apps/${{ matrix.app }}"
        ],
        "why": "npm ci installs the exact versions in the lock file."
      },
      {
        "text": "Build with the counter URL",
        "code": [
          "      - run: npm run build",
          "        working-directory: apps/${{ matrix.app }}",
          "        env:",
          "          VITE_COUNTER_URL: ${{ vars.COUNTER_URL }}"
        ],
        "why": "Vite builds the URL into the JavaScript. The URL is public anyway."
      },
      {
        "text": "Deploy with Wrangler",
        "code": [
          "      - uses: cloudflare/wrangler-action@v3",
          "        with:",
          "          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}",
          "          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}",
          "          workingDirectory: apps/${{ matrix.app }}",
          "          command: pages deploy dist --project-name=${{ matrix.project }} --branch=main"
        ],
        "why": "Wrangler uploads the built files to each project."
      },
      {
        "text": "Create the two Pages projects once",
        "commands": [
          "npx wrangler pages project create junhanshin-root --production-branch main",
          "npx wrangler pages project create junhanshin-devops --production-branch main"
        ],
        "why": "Wrangler needs both projects before the first deploy."
      },
      {
        "text": "Save the counter URL as a repository variable",
        "commands": [
          "gh variable set COUNTER_URL --body \"$COUNTER_URL\""
        ],
        "why": "A variable works here because the URL is public."
      },
      {
        "text": "Attach the custom domains in the Cloudflare dashboard",
        "why": "DNS for junhanshin.com already lives in Cloudflare."
      }
    ],
    "key": "One workflow builds and deploys both sites."
  },
  {
    "phase": 7,
    "title": "Test the handler with a mocked table",
    "doneWhen": "The tests pass locally.",
    "action": "Create test_handler.py to test the handler against a fake table.",
    "files": [
      "backend/requirements-dev.txt",
      "backend/tests/test_handler.py"
    ],
    "steps": [
      {
        "text": "Write the test packages to a file",
        "commands": [
          "printf \"pytest\\nmoto[dynamodb]\\nboto3\\n\" > backend/requirements-dev.txt"
        ],
        "why": "One file lists the packages the tests need."
      },
      {
        "text": "Install them",
        "commands": [
          "python -m pip install -r backend/requirements-dev.txt"
        ],
        "why": "pip installs them into my local Python."
      },
      {
        "text": "Create the test file",
        "commands": [
          "mkdir -p backend/tests",
          "touch backend/tests/test_handler.py"
        ],
        "why": "pytest looks for files that start with test_."
      },
      {
        "text": "Set the environment before the import",
        "code": [
          "os.environ[\"TABLE_NAME\"] = \"crc-counter\"",
          "os.environ[\"AWS_DEFAULT_REGION\"] = \"us-east-1\""
        ],
        "why": "The handler reads these values at import. The test sets them first."
      },
      {
        "text": "Create the table inside mock_aws",
        "details": [
          "Import the handler inside the mock too"
        ],
        "code": [
          "with mock_aws():",
          "    boto3.client(\"dynamodb\").create_table(...)"
        ],
        "why": "moto creates a fake DynamoDB in memory. No AWS account is involved."
      },
      {
        "text": "Call the handler twice",
        "details": [
          "Assert the first reply says 1",
          "Assert the second reply says 2"
        ],
        "why": "The count should start at 1 and rise by one."
      },
      {
        "text": "Delete the table and call again",
        "details": [
          "Assert the status code is 500"
        ],
        "why": "A missing table should return a 500."
      },
      {
        "text": "Run the tests",
        "commands": [
          "python -m pytest backend -q"
        ],
        "why": "The -q flag keeps the output short."
      }
    ],
    "key": "The tests cover both the normal path and the error path."
  },
  {
    "phase": 7,
    "title": "Run the tests in `infra.yml` before plan",
    "doneWhen": "A failing test stops the workflow.",
    "action": "Edit infra.yml to run the tests before any deploy.",
    "files": [
      ".github/workflows/infra.yml"
    ],
    "steps": [
      {
        "text": "Open the infra workflow",
        "commands": [
          "code .github/workflows/infra.yml"
        ],
        "why": "This workflow already plans and applies the backend."
      },
      {
        "text": "Add Python before the deploy role step",
        "code": [
          "- uses: actions/setup-python@v5",
          "  with:",
          "    python-version: \"3.13\""
        ],
        "why": "Python 3.13 matches the Lambda runtime."
      },
      {
        "text": "Install the test packages",
        "details": [
          "Run it from the repository root"
        ],
        "code": [
          "- run: python -m pip install -r backend/requirements-dev.txt",
          "  working-directory: ."
        ],
        "why": "The workflow runs inside infra by default. The tests live at the repository root."
      },
      {
        "text": "Run the tests before terraform init",
        "code": [
          "- run: python -m pytest backend -q",
          "  working-directory: ."
        ],
        "why": "A failing test stops the job before Terraform starts."
      },
      {
        "text": "Prove that a failure stops the job",
        "details": [
          "Push a failing test on a branch",
          "Open a pull request",
          "Check that Init never runs"
        ],
        "why": "Breaking a test on purpose proves the check works."
      }
    ],
    "key": "A failing test blocks the deploy."
  },
  {
    "phase": 8,
    "title": "Count a visit when either site loads",
    "doneWhen": "Opening either site adds one visit.",
    "action": "Create counter.js in the devops app to show the count on load.",
    "files": [
      "apps/devops/src/lib/counter.js",
      "apps/devops/.env.example",
      "apps/root/src/components/TerminalPopup.jsx"
    ],
    "steps": [
      {
        "text": "Create a lib folder and counter.js in the devops app",
        "commands": [
          "mkdir -p apps/devops/src/lib",
          "touch apps/devops/src/lib/counter.js"
        ],
        "why": "One small file holds every call to the counter."
      },
      {
        "text": "Add the URL to the devops app env",
        "code": [
          "VITE_COUNTER_URL=https://YOUR_FUNCTION_URL"
        ],
        "why": "Vite only exposes variables that start with VITE_."
      },
      {
        "text": "Call the URL once after the page loads",
        "code": [
          "const res = await fetch(import.meta.env.VITE_COUNTER_URL)",
          "const { visits } = await res.json()"
        ],
        "why": "fetch sends a GET request to the function URL."
      },
      {
        "text": "Show the number on the page",
        "why": "The number appears on the page."
      },
      {
        "text": "Hide the count if the call fails",
        "details": [
          "Catch the error and render nothing"
        ],
        "why": "When the call fails, the page hides the count and keeps working."
      },
      {
        "text": "Test on the deployed site",
        "details": [
          "CORS blocks calls from localhost"
        ],
        "why": "CORS only allows the real domains."
      }
    ],
    "key": "A failed call hides the count without breaking the page."
  },
  {
    "phase": 8,
    "title": "Count each browser once per day",
    "doneWhen": "A reload the same day adds no visit.",
    "action": "Edit counter.js to count each browser once a day.",
    "files": [
      "apps/devops/src/lib/counter.js"
    ],
    "steps": [
      {
        "text": "Get today as a date string",
        "code": [
          "const today = new Date().toISOString().slice(0, 10)"
        ],
        "why": "toISOString returns the date in a fixed format."
      },
      {
        "text": "Skip the call when today is already saved",
        "details": [
          "Show the saved total in its place"
        ],
        "why": "A saved date for today means this browser already counted."
      },
      {
        "text": "Save the date and total after a call",
        "code": [
          "localStorage.setItem(\"crc-day\", today)",
          "localStorage.setItem(\"crc-visits\", String(visits))"
        ],
        "why": "The next visit compares against these saved values."
      },
      {
        "text": "Reload and check the Network tab",
        "details": [
          "The second load should send no request"
        ],
        "why": "The Network tab shows whether a request went out."
      },
      {
        "text": "Expect one count per site",
        "details": [
          "Each domain keeps its own storage"
        ],
        "why": "Each domain keeps its own storage."
      }
    ],
    "key": "Each browser counts once a day on each site."
  },
  {
    "phase": 9,
    "title": "Replace the cost estimate with the first real bill",
    "doneWhen": "The Cost section shows billed amounts.",
    "action": "Update projects.js with the first real bill.",
    "files": [
      "apps/devops/src/data/projects.js"
    ],
    "steps": [
      {
        "text": "Wait for the first full month to close",
        "why": "A partial month gives a partial bill."
      },
      {
        "text": "Open Bills in the Billing console",
        "details": [
          "Pick the month that just ended"
        ],
        "why": "Bills lists every charge by service."
      },
      {
        "text": "Write down the charge for each service",
        "why": "Each service matches one row in the Cost section."
      },
      {
        "text": "Replace each estimate row with the billed amount",
        "why": "The billed amounts prove the design stays free."
      },
      {
        "text": "Skip the Cost Explorer API",
        "details": [
          "Each call costs $0.01"
        ],
        "why": "Each Cost Explorer API call bills $0.01."
      }
    ],
    "key": "The Cost section shows billed amounts in place of estimates."
  },
  {
    "phase": 9,
    "title": "Publish the blog post on dev.to or this portfolio",
    "doneWhen": "The post is live and linked from this page.",
    "action": "Write the blog post and publish it.",
    "noFiles": "No files in this repository. The post lives on dev.to or this portfolio.",
    "steps": [
      {
        "text": "Outline the trade-off behind each cost decision",
        "why": "The cost trade-offs are the main story of this build."
      },
      {
        "text": "Reuse the diagrams from this page",
        "why": "The diagrams on this page already show the flow."
      },
      {
        "text": "Draft and edit the post",
        "why": "A second read catches the unclear parts."
      },
      {
        "text": "Publish on dev.to or this portfolio",
        "why": "The challenge asks for a public post."
      },
      {
        "text": "Link the post from this page",
        "why": "The link connects the post to this project."
      }
    ],
    "key": "The post explains the reason behind each change."
  },
  {
    "phase": 9,
    "title": "Write the Reflection section",
    "doneWhen": "The page reads as finished work.",
    "action": "Write the Reflection and mark the project delivered.",
    "files": [
      "apps/devops/src/data/projects.js"
    ],
    "steps": [
      {
        "text": "List what broke and how it was fixed",
        "why": "The write-up is most useful when it covers real problems."
      },
      {
        "text": "Write the Reflection section",
        "why": "The section sits at the end of the page."
      },
      {
        "text": "Add a delivered month to the project data",
        "code": [
          "delivered: 'YYYY-MM'"
        ],
        "why": "The sidebar shows Delivered once this field exists."
      }
    ]
  }
]

export const CRC_COST = {
  "rows": [
    {
      "service": "Cloudflare Pages",
      "basis": "Free plan for two projects",
      "monthly": "$0.00",
      "icon": "tools/cloudflare-pages"
    },
    {
      "service": "Lambda",
      "basis": "Well under the 1M free requests each month",
      "monthly": "$0.00",
      "icon": "aws/lambda"
    },
    {
      "service": "DynamoDB",
      "basis": "5 read and 5 write units of the 25 free each month",
      "monthly": "$0.00",
      "icon": "aws/dynamodb"
    },
    {
      "service": "CloudWatch Logs",
      "basis": "14-day retention inside the 5 GB free each month",
      "monthly": "$0.00",
      "icon": "aws/cloudwatch"
    },
    {
      "service": "AWS Budgets",
      "basis": "One $1 alert budget",
      "monthly": "$0.00",
      "icon": "aws/aws"
    },
    {
      "service": "S3",
      "basis": "One state file whose old versions expire after 30 days",
      "monthly": "< $0.01",
      "icon": "aws/s3"
    }
  ],
  "total": "< $0.01",
  "summary": "Five of the six services cost $0.00. The S3 state file costs less than a cent.",
  "note": "An estimate from free-tier limits. The real bill replaces it after the first full month of running. The domain is paid either way and is left out.",
  "series": [
    {
      "id": "std",
      "label": "Standard challenge stack"
    },
    {
      "id": "ours",
      "label": "This build"
    }
  ],
  "chart": [
    {
      "label": "DNS",
      "note": "Route 53 hosted zone against Cloudflare DNS",
      "std": 0.5,
      "ours": 0
    },
    {
      "label": "Deployment state",
      "note": "one small S3 bucket on either stack",
      "std": 0.01,
      "ours": 0.01
    },
    {
      "label": "Static hosting",
      "note": "S3 and CloudFront against Cloudflare Pages",
      "std": 0,
      "ours": 0
    },
    {
      "label": "API",
      "note": "API Gateway is free for the first 12 months only",
      "std": 0,
      "ours": 0
    },
    {
      "label": "Counter",
      "note": "Lambda and DynamoDB, inside the free allowance",
      "std": 0,
      "ours": 0
    }
  ],
  "totals": {
    "std": 0.51,
    "ours": 0.01
  },
  "caveat": "The estimate uses AWS list prices for us-east-1 at résumé-site traffic."
}

// [name, children] for a folder, [name, null, flag] for a file.
// flag: 'p' not written yet, 'l' Git ignores it.
export const CRC_TREE = ["cloud-resume-challenge/", [[".github/", [["workflows/", [["infra.yml"], ["pages.yml"]]]]], ["backend/", [["functions/", [["counter/", [["handler.py"]]]]], ["tests/", [["test_handler.py", null, "p"]]], ["requirements-dev.txt", null, "p"]]], ["infra/", [["bootstrap/", [["deploy_policy.tf"], ["main.tf"], ["outputs.tf"], ["variables.tf"]]], ["backend.hcl", null, "l"], ["backend.hcl.example"], ["dynamodb.tf"], ["iam.tf"], ["lambda.tf"], ["outputs.tf"], ["README.md"], ["variables.tf"], ["versions.tf"]]]]]
