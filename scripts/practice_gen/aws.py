"""Domain-specific practice generators for the `aws/` folder.

7 topics: aws-practitioner, aws-lambda-deep-dive, aws-mastery,
aws-vpc-networking, aws-rds-advanced, aws-ecs-fargate, aws-sqs.

Each lab uses the unix-simulator (grep / sed / cat / find on seeded
CloudFormation YAML, IAM JSON, lambda code, VPC configs, RDS settings,
ECS task definitions, SQS queue configs) plus FS content predicates.
"""
from __future__ import annotations
from . import cwd, file_content, challenge, lab, practice


# ---------------------------------------------------------------------------
# aws-practitioner
# ---------------------------------------------------------------------------
def gen_aws_practitioner() -> dict:
    scratch = "/home/student/aws-fund"
    files = {
        "services.md": (
            "# AWS Core Services Map\n\n"
            "## Compute\n- EC2 - virtual machines\n- Lambda - serverless functions\n"
            "- ECS / Fargate - containers\n- Elastic Beanstalk - PaaS\n\n"
            "## Storage\n- S3 - object storage\n- EBS - block storage\n- EFS - file storage\n- Glacier - archive\n\n"
            "## Database\n- RDS - managed SQL\n- DynamoDB - NoSQL key-value\n- ElastiCache - Redis/Memcached\n- Aurora - cloud-native MySQL/PostgreSQL\n\n"
            "## Networking\n- VPC - virtual network\n- CloudFront - CDN\n- Route 53 - DNS\n- API Gateway - REST/WebSocket frontdoor\n\n"
            "## IAM/Security\n- IAM - users/roles/policies\n- KMS - encryption keys\n- Secrets Manager - secret storage\n- WAF - web app firewall\n"
        ),
        "iam-policy.json": (
            "{\n"
            "  \"Version\": \"2012-10-17\",\n"
            "  \"Statement\": [\n"
            "    {\n"
            "      \"Sid\": \"AllowS3ReadOnly\",\n"
            "      \"Effect\": \"Allow\",\n"
            "      \"Action\": [\"s3:GetObject\", \"s3:ListBucket\"],\n"
            "      \"Resource\": [\"arn:aws:s3:::my-bucket\", \"arn:aws:s3:::my-bucket/*\"]\n"
            "    },\n"
            "    {\n"
            "      \"Sid\": \"DenyDelete\",\n"
            "      \"Effect\": \"Deny\",\n"
            "      \"Action\": \"s3:DeleteObject\",\n"
            "      \"Resource\": \"*\"\n"
            "    }\n"
            "  ]\n"
            "}\n"
        ),
        "pricing-tiers.csv": (
            "service,tier,monthly_cost_usd\n"
            "ec2_t3_micro,on-demand,7.49\n"
            "ec2_t3_micro,reserved-1yr,4.67\n"
            "ec2_t3_micro,spot,2.31\n"
            "s3_standard_1gb,storage,0.023\n"
            "lambda_1m_invocations,compute,0.20\n"
            "rds_db_t3_micro,instance,14.60\n"
        ),
        "shared-responsibility.md": (
            "# Shared Responsibility\n\n## AWS responsibility (security OF the cloud)\n"
            "- Hardware, datacenters, hypervisor\n- Managed-service runtime (RDS engine, Lambda runtime)\n\n"
            "## Customer responsibility (security IN the cloud)\n- OS patching on EC2\n- Application code\n- IAM users, roles, policies\n- Encryption keys + KMS rotation\n- Network rules (security groups, NACLs)\n\nTODO: review per service\n"
        ),
    }
    return practice(
        intro=(
            "AWS Practitioner essentials: the service taxonomy, IAM JSON policies, "
            "pricing tiers, and the shared-responsibility model.  Inspect four "
            "real-shaped reference files and extract the answers."
        ),
        labs=[
            lab(
                "service-taxonomy",
                "🗺 Lab 1 · Service taxonomy",
                "## Goal\nMap AWS services to categories.\n\n**Commands:** `ls`, `cat`, `grep`, `wc -l`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ap-cd",      f"Move into the AWS lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("ap-cat",     "Print `services.md`.", expect_command=r"^cat\s+.*services\.md"),
                    challenge("ap-compute", "Find every Compute service (grep `Compute`).",
                              expect_command=r"grep\s+-A\s*\d+\s+Compute.*services\.md|grep\s+.*Compute.*services\.md"),
                    challenge("ap-s3",      "Find every S3 mention across all files.",
                              expect_command=r"grep\s+-r\s+.*\bS3\b"),
                    challenge("ap-iam",     "Find every IAM/Security service in `services.md`.",
                              expect_command=r"grep\s+.*IAM.*services\.md"),
                    challenge("ap-count",   "COUNT total services in `services.md` (`grep -c ^-`).",
                              expect_command=r"grep\s+-c\s+\^?-\s+.*services\.md|grep\s+-c\s+^-\s+services\.md"),
                ],
            ),
            lab(
                "iam-policy",
                "🔑 Lab 2 · Inspect an IAM policy",
                "## Goal\nRead the policy JSON.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("iam-cat",     "Print `iam-policy.json`.", expect_command=r"^cat\s+.*iam-policy\.json"),
                    challenge("iam-effect",  "Find every `\"Effect\":` line.",
                              expect_command=r"grep\s+.*\"Effect\".*iam-policy\.json"),
                    challenge("iam-allow",   "Find the `Allow` statement.",
                              expect_command=r"grep\s+.*\"Allow\".*iam-policy\.json"),
                    challenge("iam-deny",    "Find the `Deny` statement.",
                              expect_command=r"grep\s+.*\"Deny\".*iam-policy\.json"),
                    challenge("iam-actions", "Find every action like `s3:GetObject`.",
                              expect_command=r"grep\s+.*s3:.*iam-policy\.json"),
                    challenge("iam-arn",     "Find every `arn:aws:` resource reference.",
                              expect_command=r"grep\s+.*arn:aws:.*iam-policy\.json"),
                ],
            ),
            lab(
                "pricing",
                "💵 Lab 3 · Inspect pricing tiers",
                "## Goal\nCompare costs across tiers.\n\n**Commands:** `cat`, `grep`, `sort`, `awk`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("pr-cat",     "Print the pricing CSV.", expect_command=r"^cat\s+.*pricing-tiers\.csv"),
                    challenge("pr-ec2",     "Find every EC2 tier (grep `ec2_`).",
                              expect_command=r"grep\s+.*ec2_.*pricing-tiers\.csv"),
                    challenge("pr-spot",    "Find the spot pricing row.",
                              expect_command=r"grep\s+.*\bspot\b.*pricing-tiers\.csv"),
                    challenge("pr-reserved","Find the reserved-instance pricing row.",
                              expect_command=r"grep\s+.*reserved.*pricing-tiers\.csv"),
                    challenge("pr-cut",     "Use `cut -d, -f3` to extract the cost column.",
                              expect_command=r"cut\s+-d,?\s*-f\s*3\s+.*pricing-tiers\.csv|cut\s+-d,\s+-f3\s+.*pricing-tiers\.csv"),
                ],
            ),
            lab(
                "shared-responsibility",
                "🤝 Lab 4 · Shared responsibility",
                "## Goal\nClassify who owns what.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("sr-cat",      "Print `shared-responsibility.md`.", expect_command=r"^cat\s+.*shared-responsibility\.md"),
                    challenge("sr-aws",      "Find every AWS-side responsibility (grep `AWS responsibility`).",
                              expect_command=r"grep\s+-A\s*\d+\s+AWS\s+responsibility.*shared-responsibility\.md|grep\s+.*AWS\s+responsibility.*shared-responsibility\.md"),
                    challenge("sr-customer", "Find every Customer-side responsibility.",
                              expect_command=r"grep\s+.*Customer\s+responsibility.*shared-responsibility\.md"),
                    challenge("sr-kms",      "Find the KMS mention.",
                              expect_command=r"grep\s+.*\bKMS\b.*shared-responsibility\.md"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# aws-lambda-deep-dive
# ---------------------------------------------------------------------------
def gen_aws_lambda_deep_dive() -> dict:
    scratch = "/home/student/lambda-lab"
    files = {
        "handler.py": (
            "import json\n"
            "import boto3\n"
            "import os\n\n"
            "s3 = boto3.client('s3')\n"
            "BUCKET = os.environ['BUCKET_NAME']\n"
            "TABLE = os.environ['TABLE_NAME']\n\n"
            "def lambda_handler(event, context):\n"
            "    print(f'request_id={context.aws_request_id}')\n"
            "    print(f'remaining_ms={context.get_remaining_time_in_millis()}')\n"
            "    body = json.loads(event.get('body', '{}'))\n"
            "    try:\n"
            "        result = process(body)\n"
            "        return {'statusCode': 200, 'body': json.dumps(result)}\n"
            "    except ValueError as e:\n"
            "        return {'statusCode': 400, 'body': str(e)}\n"
            "    except Exception as e:\n"
            "        print(f'ERROR: {e}')\n"
            "        return {'statusCode': 500, 'body': 'internal error'}\n\n"
            "def process(body):\n"
            "    if 'name' not in body:\n"
            "        raise ValueError('name required')\n"
            "    return {'greeting': f'hello {body[\"name\"]}'}\n"
            "# TODO: add cold-start optimisation\n"
        ),
        "template.yml": (
            "AWSTemplateFormatVersion: '2010-09-09'\n"
            "Transform: AWS::Serverless-2016-10-31\n"
            "Resources:\n"
            "  HelloFn:\n"
            "    Type: AWS::Serverless::Function\n"
            "    Properties:\n"
            "      Runtime: python3.11\n"
            "      Handler: handler.lambda_handler\n"
            "      MemorySize: 256\n"
            "      Timeout: 30\n"
            "      ReservedConcurrentExecutions: 100\n"
            "      Environment:\n"
            "        Variables:\n"
            "          BUCKET_NAME: !Ref UploadsBucket\n"
            "          TABLE_NAME:  !Ref UsersTable\n"
            "      Events:\n"
            "        Api:\n"
            "          Type: HttpApi\n"
            "          Properties:\n"
            "            Path: /hello\n"
            "            Method: post\n"
            "      Policies:\n"
            "        - S3ReadPolicy: { BucketName: !Ref UploadsBucket }\n"
            "        - DynamoDBCrudPolicy: { TableName: !Ref UsersTable }\n"
        ),
        "cold-start.log": (
            "REPORT RequestId: 1 Duration: 1850ms Billed: 1900ms Memory: 256MB Init: 480ms\n"
            "REPORT RequestId: 2 Duration: 42ms   Billed: 100ms  Memory: 256MB\n"
            "REPORT RequestId: 3 Duration: 38ms   Billed: 100ms  Memory: 256MB\n"
            "REPORT RequestId: 4 Duration: 1920ms Billed: 1950ms Memory: 256MB Init: 510ms\n"
        ),
        "destinations.yml": (
            "# Async invocation destinations\n"
            "OnSuccess: arn:aws:sqs:us-east-1:123:success-queue\n"
            "OnFailure: arn:aws:sns:us-east-1:123:errors-topic\n"
            "MaxRetryAttempts: 2\n"
            "MaximumEventAgeInSeconds: 3600\n"
        ),
    }
    return practice(
        intro=(
            "Lambda deep dive: handler shape, environment variables, IAM policies, "
            "cold starts, async destinations, and event sources.  Inspect a real "
            "SAM template + Python handler + cold-start log + async destinations."
        ),
        labs=[
            lab(
                "handler-anatomy",
                "λ Lab 1 · Lambda handler anatomy",
                "## Goal\nGrep the handler signature and runtime APIs.\n\n**Commands:** `cat`, `grep`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("hd-cd",       f"Move into the Lambda lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("hd-cat",      "Print `handler.py`.", expect_command=r"^cat\s+.*handler\.py"),
                    challenge("hd-sig",      "Find the `def lambda_handler(event, context)` signature.",
                              expect_command=r"grep\s+.*def\s+lambda_handler.*handler\.py"),
                    challenge("hd-context",  "Find every `context.` usage.",
                              expect_command=r"grep\s+.*context\..*handler\.py"),
                    challenge("hd-env",      "Find every `os.environ` reference.",
                              expect_command=r"grep\s+.*os\.environ.*handler\.py"),
                    challenge("hd-boto",     "Find the boto3 client init.",
                              expect_command=r"grep\s+.*boto3\.client.*handler\.py"),
                    challenge("hd-status",   "Find every `statusCode` return.",
                              expect_command=r"grep\s+.*statusCode.*handler\.py"),
                ],
            ),
            lab(
                "sam-template",
                "🧰 Lab 2 · Inspect the SAM template",
                "## Goal\nGrep runtime, memory, timeout, env vars, events.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("sm-cat",      "Print `template.yml`.", expect_command=r"^cat\s+.*template\.yml"),
                    challenge("sm-runtime",  "Find the `Runtime:` line.",
                              expect_command=r"grep\s+.*Runtime:.*template\.yml"),
                    challenge("sm-handler",  "Find the `Handler:` line.",
                              expect_command=r"grep\s+.*Handler:.*template\.yml"),
                    challenge("sm-memory",   "Find the `MemorySize:` line.",
                              expect_command=r"grep\s+.*MemorySize:.*template\.yml"),
                    challenge("sm-timeout",  "Find the `Timeout:` line.",
                              expect_command=r"grep\s+.*Timeout:.*template\.yml"),
                    challenge("sm-rcc",      "Find the `ReservedConcurrentExecutions:` setting.",
                              expect_command=r"grep\s+.*ReservedConcurrentExecutions.*template\.yml"),
                    challenge("sm-events",   "Find the `Events:` block.",
                              expect_command=r"grep\s+.*\bEvents:.*template\.yml"),
                    challenge("sm-policies", "Find every `Policies:` reference.",
                              expect_command=r"grep\s+.*Policies:.*template\.yml"),
                ],
            ),
            lab(
                "cold-starts",
                "❄️ Lab 3 · Identify cold starts",
                "## Goal\nFind cold-start REPORT lines.\n\n**Commands:** `cat`, `grep`, `grep -c`, `awk`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("cs-cat",      "Print `cold-start.log`.", expect_command=r"^cat\s+.*cold-start\.log"),
                    challenge("cs-init",     "Find every line containing `Init:` (cold starts).",
                              expect_command=r"grep\s+.*\bInit:.*cold-start\.log"),
                    challenge("cs-count",    "COUNT cold starts (`grep -c Init:`).",
                              expect_command=r"grep\s+-c\s+Init:\s+.*cold-start\.log"),
                    challenge("cs-warm",     "Find requests with sub-50ms `Duration:` (warm invocations).",
                              expect_command=r"grep\s+.*Duration:\s*3.*cold-start\.log|grep\s+.*Duration:\s*4.*cold-start\.log"),
                    challenge("cs-memory",   "Find every `Memory:` line.",
                              expect_command=r"grep\s+.*Memory:.*cold-start\.log"),
                ],
            ),
            lab(
                "async-destinations",
                "↪️ Lab 4 · Async destinations",
                "## Goal\nGrep success/failure destinations + retries.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ad-cat",      "Print `destinations.yml`.", expect_command=r"^cat\s+.*destinations\.yml"),
                    challenge("ad-success",  "Find the `OnSuccess:` destination.",
                              expect_command=r"grep\s+.*OnSuccess:.*destinations\.yml"),
                    challenge("ad-failure",  "Find the `OnFailure:` destination.",
                              expect_command=r"grep\s+.*OnFailure:.*destinations\.yml"),
                    challenge("ad-retry",    "Find the `MaxRetryAttempts:` setting.",
                              expect_command=r"grep\s+.*MaxRetryAttempts.*destinations\.yml"),
                    challenge("ad-age",      "Find the max event age setting.",
                              expect_command=r"grep\s+.*MaximumEventAgeInSeconds.*destinations\.yml"),
                ],
            ),
            lab(
                "tighten-config",
                "🔧 Lab 5 · Tighten the config",
                "## Goal\nIncrease memory and reduce timeout.\n\n**Commands:** `sed`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("tc-memory","Use `sed` to change `MemorySize: 256` to `MemorySize: 512` in `template.yml`.",
                              expect_command=r"sed\s+(-i[^\s]*\s+)?(-e\s+)?[\"']?s/MemorySize:\s*256/MemorySize:\s*512"),
                    challenge("tc-add-tags","Append a `Tags:` block to `template.yml` with `Owner: team-platform`.",
                              expect_fs=file_content(scratch + "/template.yml", r"Tags:\s*\n\s+Owner:\s+team-platform", flags="s")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# aws-mastery (advanced patterns)
# ---------------------------------------------------------------------------
def gen_aws_mastery() -> dict:
    scratch = "/home/student/aws-mastery"
    files = {
        "step-functions.json": (
            "{\n  \"Comment\": \"Order processing\",\n"
            "  \"StartAt\": \"Validate\",\n"
            "  \"States\": {\n"
            "    \"Validate\": { \"Type\": \"Task\", \"Resource\": \"arn:aws:lambda:::function:ValidateOrder\", \"Next\": \"Charge\" },\n"
            "    \"Charge\":   { \"Type\": \"Task\", \"Resource\": \"arn:aws:lambda:::function:ChargeCard\",  \"Next\": \"Choice1\" },\n"
            "    \"Choice1\":  { \"Type\": \"Choice\", \"Choices\": [{ \"Variable\": \"$.success\", \"BooleanEquals\": true, \"Next\": \"Ship\" }], \"Default\": \"Refund\" },\n"
            "    \"Ship\":     { \"Type\": \"Task\", \"Resource\": \"arn:aws:lambda:::function:Ship\", \"End\": true },\n"
            "    \"Refund\":   { \"Type\": \"Task\", \"Resource\": \"arn:aws:lambda:::function:Refund\", \"End\": true }\n"
            "  }\n}\n"
        ),
        "event-bridge.yml": (
            "Rules:\n"
            "  OrderCreated:\n"
            "    EventPattern:\n"
            "      source: ['app.orders']\n"
            "      detail-type: ['OrderCreated']\n"
            "    Targets:\n"
            "      - Arn: !GetAtt ProcessOrderFn.Arn\n"
            "      - Arn: !GetAtt LogToS3Fn.Arn\n"
        ),
        "appsync-schema.graphql": (
            "type Query {\n"
            "  user(id: ID!): User\n"
            "  users: [User!]!\n"
            "}\n"
            "type Mutation {\n"
            "  createUser(input: UserInput!): User!\n"
            "}\n"
            "type Subscription {\n"
            "  onUserCreated: User\n"
            "  @aws_subscribe(mutations: [\"createUser\"])\n"
            "}\n"
            "type User { id: ID!  name: String!  email: String }\n"
        ),
    }
    return practice(
        intro=(
            "AWS mastery: orchestration with Step Functions, event-driven via "
            "EventBridge, real-time with AppSync subscriptions.  Inspect three "
            "advanced patterns."
        ),
        labs=[
            lab(
                "step-functions",
                "🔀 Lab 1 · Step Functions state machine",
                "## Goal\nWalk the state machine.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("sf-cd",      f"Move into the AWS mastery lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("sf-cat",     "Print `step-functions.json`.", expect_command=r"^cat\s+.*step-functions\.json"),
                    challenge("sf-states",  "Find every `\"Type\":` line.",
                              expect_command=r"grep\s+.*\"Type\".*step-functions\.json"),
                    challenge("sf-tasks",   "Find every Task state.",
                              expect_command=r"grep\s+.*\"Task\".*step-functions\.json"),
                    challenge("sf-choice",  "Find the Choice state.",
                              expect_command=r"grep\s+.*\"Choice\".*step-functions\.json"),
                    challenge("sf-start",   "Find the StartAt entry.",
                              expect_command=r"grep\s+.*StartAt.*step-functions\.json"),
                    challenge("sf-end",     "Find every `\"End\": true` terminal state.",
                              expect_command=r"grep\s+.*\"End\".*step-functions\.json"),
                ],
            ),
            lab(
                "event-bridge",
                "📡 Lab 2 · EventBridge rules",
                "## Goal\nGrep event patterns + targets.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("eb-cat",     "Print `event-bridge.yml`.", expect_command=r"^cat\s+.*event-bridge\.yml"),
                    challenge("eb-pattern", "Find the `EventPattern:` block.",
                              expect_command=r"grep\s+.*EventPattern:.*event-bridge\.yml"),
                    challenge("eb-source",  "Find the `source:` filter.",
                              expect_command=r"grep\s+.*\bsource:.*event-bridge\.yml"),
                    challenge("eb-targets", "Find the `Targets:` block.",
                              expect_command=r"grep\s+.*Targets:.*event-bridge\.yml"),
                    challenge("eb-count",   "COUNT every `Arn:` target line.",
                              expect_command=r"grep\s+-c\s+\bArn:.*event-bridge\.yml"),
                ],
            ),
            lab(
                "appsync",
                "📈 Lab 3 · AppSync GraphQL",
                "## Goal\nGrep types + subscriptions.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("as-cat",      "Print `appsync-schema.graphql`.",
                              expect_command=r"^cat\s+.*appsync-schema\.graphql"),
                    challenge("as-query",    "Find every Query field.",
                              expect_command=r"grep\s+.*\btype\s+Query.*appsync-schema\.graphql"),
                    challenge("as-mutation", "Find the Mutation type.",
                              expect_command=r"grep\s+.*\btype\s+Mutation.*appsync-schema\.graphql"),
                    challenge("as-sub",      "Find the @aws_subscribe directive.",
                              expect_command=r"grep\s+.*@aws_subscribe.*appsync-schema\.graphql"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# aws-vpc-networking
# ---------------------------------------------------------------------------
def gen_aws_vpc_networking() -> dict:
    scratch = "/home/student/vpc-lab"
    files = {
        "vpc.yml": (
            "Resources:\n"
            "  AppVPC:\n"
            "    Type: AWS::EC2::VPC\n"
            "    Properties:\n"
            "      CidrBlock: 10.0.0.0/16\n"
            "      EnableDnsSupport: true\n"
            "      EnableDnsHostnames: true\n"
            "  PublicSubnetA:\n"
            "    Type: AWS::EC2::Subnet\n"
            "    Properties: { VpcId: !Ref AppVPC, CidrBlock: 10.0.1.0/24, AvailabilityZone: us-east-1a, MapPublicIpOnLaunch: true }\n"
            "  PrivateSubnetA:\n"
            "    Type: AWS::EC2::Subnet\n"
            "    Properties: { VpcId: !Ref AppVPC, CidrBlock: 10.0.10.0/24, AvailabilityZone: us-east-1a }\n"
            "  PublicSubnetB:\n"
            "    Type: AWS::EC2::Subnet\n"
            "    Properties: { VpcId: !Ref AppVPC, CidrBlock: 10.0.2.0/24, AvailabilityZone: us-east-1b, MapPublicIpOnLaunch: true }\n"
            "  IGW:\n"
            "    Type: AWS::EC2::InternetGateway\n"
            "  NATGW:\n"
            "    Type: AWS::EC2::NatGateway\n"
        ),
        "security-groups.yml": (
            "Resources:\n"
            "  WebSG:\n"
            "    Type: AWS::EC2::SecurityGroup\n"
            "    Properties:\n"
            "      GroupDescription: Allow HTTP/HTTPS from internet\n"
            "      SecurityGroupIngress:\n"
            "        - { IpProtocol: tcp, FromPort: 80,  ToPort: 80,  CidrIp: 0.0.0.0/0 }\n"
            "        - { IpProtocol: tcp, FromPort: 443, ToPort: 443, CidrIp: 0.0.0.0/0 }\n"
            "      SecurityGroupEgress:\n"
            "        - { IpProtocol: -1, CidrIp: 0.0.0.0/0 }\n"
            "  DBSG:\n"
            "    Type: AWS::EC2::SecurityGroup\n"
            "    Properties:\n"
            "      GroupDescription: Allow Postgres from web SG only\n"
            "      SecurityGroupIngress:\n"
            "        - { IpProtocol: tcp, FromPort: 5432, ToPort: 5432, SourceSecurityGroupId: !Ref WebSG }\n"
        ),
        "route-tables.yml": (
            "PublicRouteTable:\n  Routes:\n    - { DestinationCidrBlock: 0.0.0.0/0, GatewayId: !Ref IGW }\n"
            "PrivateRouteTable:\n  Routes:\n    - { DestinationCidrBlock: 0.0.0.0/0, NatGatewayId: !Ref NATGW }\n"
        ),
    }
    return practice(
        intro=(
            "AWS networking: VPC with public/private subnets across AZs, "
            "Internet Gateway + NAT Gateway, security groups, route tables. "
            "Inspect a production-shaped 3-tier VPC."
        ),
        labs=[
            lab(
                "vpc-anatomy",
                "🏗 Lab 1 · VPC anatomy",
                "## Goal\nGrep VPC, subnets, AZs, CIDRs.\n\n**Commands:** `cat`, `grep`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("v-cd",       f"Move into the VPC lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("v-cat",      "Print `vpc.yml`.", expect_command=r"^cat\s+.*vpc\.yml"),
                    challenge("v-cidr",     "Find every `CidrBlock:` declaration.",
                              expect_command=r"grep\s+.*CidrBlock:.*vpc\.yml"),
                    challenge("v-az",       "Find every `AvailabilityZone:` placement.",
                              expect_command=r"grep\s+.*AvailabilityZone:.*vpc\.yml"),
                    challenge("v-public",   "Find every public subnet (`MapPublicIpOnLaunch`).",
                              expect_command=r"grep\s+.*MapPublicIpOnLaunch.*vpc\.yml"),
                    challenge("v-igw",      "Find the InternetGateway resource.",
                              expect_command=r"grep\s+.*InternetGateway.*vpc\.yml"),
                    challenge("v-nat",      "Find the NatGateway resource.",
                              expect_command=r"grep\s+.*NatGateway.*vpc\.yml"),
                    challenge("v-count-subnets","COUNT every `Subnet` resource.",
                              expect_command=r"grep\s+-c\s+\bSubnet\b.*vpc\.yml"),
                ],
            ),
            lab(
                "security-groups",
                "🛡 Lab 2 · Security groups",
                "## Goal\nGrep ingress/egress rules.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("sg-cat",     "Print `security-groups.yml`.", expect_command=r"^cat\s+.*security-groups\.yml"),
                    challenge("sg-ingress", "Find every `SecurityGroupIngress` block.",
                              expect_command=r"grep\s+.*SecurityGroupIngress.*security-groups\.yml"),
                    challenge("sg-egress",  "Find the `SecurityGroupEgress` block.",
                              expect_command=r"grep\s+.*SecurityGroupEgress.*security-groups\.yml"),
                    challenge("sg-80",      "Find the port-80 rule.",
                              expect_command=r"grep\s+.*FromPort:\s*80.*security-groups\.yml"),
                    challenge("sg-443",     "Find the port-443 rule.",
                              expect_command=r"grep\s+.*FromPort:\s*443.*security-groups\.yml"),
                    challenge("sg-5432",    "Find the port-5432 (Postgres) rule.",
                              expect_command=r"grep\s+.*5432.*security-groups\.yml"),
                    challenge("sg-source",  "Find the `SourceSecurityGroupId` chained rule.",
                              expect_command=r"grep\s+.*SourceSecurityGroupId.*security-groups\.yml"),
                ],
            ),
            lab(
                "route-tables",
                "🗺 Lab 3 · Route tables",
                "## Goal\nGrep public vs private routes.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("rt-cat",     "Print `route-tables.yml`.", expect_command=r"^cat\s+.*route-tables\.yml"),
                    challenge("rt-public",  "Find the public route table.",
                              expect_command=r"grep\s+.*PublicRouteTable.*route-tables\.yml"),
                    challenge("rt-private", "Find the private route table.",
                              expect_command=r"grep\s+.*PrivateRouteTable.*route-tables\.yml"),
                    challenge("rt-igw",     "Find the IGW route.",
                              expect_command=r"grep\s+.*GatewayId.*route-tables\.yml"),
                    challenge("rt-natgw",   "Find the NAT route.",
                              expect_command=r"grep\s+.*NatGatewayId.*route-tables\.yml"),
                ],
            ),
            lab(
                "add-subnet",
                "➕ Lab 4 · Add a 3rd-AZ private subnet",
                "## Goal\nAppend a `PrivateSubnetB` to `vpc.yml`.\n\n**Commands:** `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("nb-add","Append a `PrivateSubnetB` resource with `CidrBlock: 10.0.11.0/24` in `us-east-1b`.",
                              expect_fs=file_content(scratch + "/vpc.yml", r"PrivateSubnetB[^\n]*\n[\s\S]*?CidrBlock:\s*10\.0\.11\.0/24", flags="s")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# aws-rds-advanced
# ---------------------------------------------------------------------------
def gen_aws_rds_advanced() -> dict:
    scratch = "/home/student/rds-lab"
    files = {
        "rds.yml": (
            "Resources:\n"
            "  PrimaryDB:\n"
            "    Type: AWS::RDS::DBInstance\n"
            "    Properties:\n"
            "      Engine: postgres\n"
            "      EngineVersion: '16.2'\n"
            "      DBInstanceClass: db.r6g.large\n"
            "      AllocatedStorage: 200\n"
            "      MultiAZ: true\n"
            "      BackupRetentionPeriod: 14\n"
            "      DeletionProtection: true\n"
            "      StorageEncrypted: true\n"
            "      KmsKeyId: !Ref DBKey\n"
            "      EnablePerformanceInsights: true\n"
            "      MonitoringInterval: 60\n"
            "  ReadReplica:\n"
            "    Type: AWS::RDS::DBInstance\n"
            "    Properties:\n"
            "      SourceDBInstanceIdentifier: !Ref PrimaryDB\n"
            "      DBInstanceClass: db.r6g.large\n"
            "  AuroraCluster:\n"
            "    Type: AWS::RDS::DBCluster\n"
            "    Properties:\n"
            "      Engine: aurora-postgresql\n"
            "      ServerlessV2ScalingConfiguration: { MinCapacity: 0.5, MaxCapacity: 8 }\n"
        ),
        "slow-queries.log": (
            "duration=5240ms query='SELECT * FROM orders WHERE customer_id=$1'\n"
            "duration=12ms   query='SELECT COUNT(*) FROM users WHERE id=$1'\n"
            "duration=8800ms query='SELECT * FROM orders o JOIN users u ON ...' rows=2000000\n"
            "duration=3ms    query='SELECT id FROM users WHERE email=$1' index=idx_email\n"
        ),
        "parameter-group.txt": (
            "shared_buffers = 8GB\n"
            "max_connections = 200\n"
            "work_mem = 16MB\n"
            "effective_cache_size = 24GB\n"
            "log_min_duration_statement = 1000   # log queries > 1s\n"
            "# TODO: tune autovacuum\n"
        ),
    }
    return practice(
        intro=(
            "Advanced RDS: Multi-AZ, read replicas, Aurora Serverless v2, "
            "performance insights, slow-query logs, parameter groups.  Inspect "
            "a production-grade Postgres stack."
        ),
        labs=[
            lab(
                "rds-config",
                "💾 Lab 1 · RDS instance config",
                "## Goal\nGrep engine, class, HA, backups, encryption.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("rd-cd",      f"Move into the RDS lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("rd-cat",     "Print `rds.yml`.", expect_command=r"^cat\s+.*rds\.yml"),
                    challenge("rd-engine",  "Find every `Engine:` declaration.",
                              expect_command=r"grep\s+.*Engine:.*rds\.yml"),
                    challenge("rd-multi",   "Find the `MultiAZ:` setting.",
                              expect_command=r"grep\s+.*MultiAZ:.*rds\.yml"),
                    challenge("rd-backup",  "Find the `BackupRetentionPeriod:` setting.",
                              expect_command=r"grep\s+.*BackupRetentionPeriod.*rds\.yml"),
                    challenge("rd-encrypt", "Find the `StorageEncrypted:` setting.",
                              expect_command=r"grep\s+.*StorageEncrypted.*rds\.yml"),
                    challenge("rd-pi",      "Find the `EnablePerformanceInsights:` setting.",
                              expect_command=r"grep\s+.*PerformanceInsights.*rds\.yml"),
                    challenge("rd-replica", "Find the read replica's `SourceDBInstanceIdentifier:`.",
                              expect_command=r"grep\s+.*SourceDBInstanceIdentifier.*rds\.yml"),
                    challenge("rd-aurora",  "Find the Aurora Serverless v2 scaling block.",
                              expect_command=r"grep\s+.*ServerlessV2ScalingConfiguration.*rds\.yml"),
                ],
            ),
            lab(
                "slow-queries",
                "🐌 Lab 2 · Slow-query investigation",
                "## Goal\nGrep queries by duration.\n\n**Commands:** `cat`, `grep`, `awk`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("sq-cat",      "Print `slow-queries.log`.", expect_command=r"^cat\s+.*slow-queries\.log"),
                    challenge("sq-grep",     "Find every query with > 1000ms duration (grep `duration=[0-9]+ms`).",
                              expect_command=r"grep\s+-E\s+.*duration=[0-9]+ms.*slow-queries\.log|grep\s+.*duration=.*slow-queries\.log"),
                    challenge("sq-join",     "Find the JOIN query.",
                              expect_command=r"grep\s+.*\bJOIN\b.*slow-queries\.log"),
                    challenge("sq-index",    "Find the query that already uses an index.",
                              expect_command=r"grep\s+.*\bindex=.*slow-queries\.log"),
                ],
            ),
            lab(
                "parameter-group",
                "⚙️ Lab 3 · Parameter group",
                "## Goal\nGrep Postgres tunables.\n\n**Commands:** `cat`, `grep`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("pg-cat",      "Print `parameter-group.txt`.", expect_command=r"^cat\s+.*parameter-group\.txt"),
                    challenge("pg-buffers",  "Find the `shared_buffers` setting.",
                              expect_command=r"grep\s+.*shared_buffers.*parameter-group\.txt"),
                    challenge("pg-conn",     "Find the `max_connections` setting.",
                              expect_command=r"grep\s+.*max_connections.*parameter-group\.txt"),
                    challenge("pg-add-vac",  "Append `autovacuum_naptime = 30s` to `parameter-group.txt`.",
                              expect_fs=file_content(scratch + "/parameter-group.txt", r"autovacuum_naptime\s*=\s*30s")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# aws-ecs-fargate
# ---------------------------------------------------------------------------
def gen_aws_ecs_fargate() -> dict:
    scratch = "/home/student/ecs-lab"
    files = {
        "task-definition.json": (
            "{\n"
            "  \"family\": \"web-app\",\n"
            "  \"networkMode\": \"awsvpc\",\n"
            "  \"requiresCompatibilities\": [\"FARGATE\"],\n"
            "  \"cpu\": \"512\",\n"
            "  \"memory\": \"1024\",\n"
            "  \"executionRoleArn\": \"arn:aws:iam::123:role/ecsTaskExecRole\",\n"
            "  \"taskRoleArn\":      \"arn:aws:iam::123:role/AppTaskRole\",\n"
            "  \"containerDefinitions\": [{\n"
            "    \"name\": \"web\",\n"
            "    \"image\": \"123.dkr.ecr.us-east-1.amazonaws.com/web:1.0\",\n"
            "    \"essential\": true,\n"
            "    \"portMappings\": [{ \"containerPort\": 8080, \"protocol\": \"tcp\" }],\n"
            "    \"environment\": [{ \"name\": \"NODE_ENV\", \"value\": \"production\" }],\n"
            "    \"logConfiguration\": { \"logDriver\": \"awslogs\", \"options\": { \"awslogs-group\": \"/ecs/web-app\", \"awslogs-region\": \"us-east-1\", \"awslogs-stream-prefix\": \"web\" } },\n"
            "    \"healthCheck\": { \"command\": [\"CMD-SHELL\", \"curl -f http://localhost:8080/health || exit 1\"], \"interval\": 30, \"timeout\": 5, \"retries\": 3 }\n"
            "  }]\n"
            "}\n"
        ),
        "service.yml": (
            "Resources:\n"
            "  WebService:\n"
            "    Type: AWS::ECS::Service\n"
            "    Properties:\n"
            "      LaunchType: FARGATE\n"
            "      DesiredCount: 3\n"
            "      DeploymentConfiguration:\n"
            "        MinimumHealthyPercent: 100\n"
            "        MaximumPercent: 200\n"
            "      NetworkConfiguration:\n"
            "        AwsvpcConfiguration:\n"
            "          Subnets: [!Ref PrivateSubnetA, !Ref PrivateSubnetB]\n"
            "          SecurityGroups: [!Ref WebSG]\n"
            "      LoadBalancers:\n"
            "        - TargetGroupArn: !Ref TG\n"
            "          ContainerName: web\n"
            "          ContainerPort: 8080\n"
        ),
        "autoscaling.yml": (
            "Resources:\n"
            "  CpuScaling:\n"
            "    Type: AWS::ApplicationAutoScaling::ScalingPolicy\n"
            "    Properties:\n"
            "      PolicyType: TargetTrackingScaling\n"
            "      TargetTrackingScalingPolicyConfiguration:\n"
            "        TargetValue: 70.0\n"
            "        PredefinedMetricSpecification:\n"
            "          PredefinedMetricType: ECSServiceAverageCPUUtilization\n"
        ),
    }
    return practice(
        intro=(
            "ECS on Fargate: task definitions, services with rolling deploys, "
            "auto-scaling on CPU.  Inspect a complete container deployment."
        ),
        labs=[
            lab(
                "task-def",
                "📦 Lab 1 · Task definition",
                "## Goal\nGrep family, CPU, memory, container.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("td-cd",       f"Move into the ECS lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("td-cat",      "Print `task-definition.json`.", expect_command=r"^cat\s+.*task-definition\.json"),
                    challenge("td-family",   "Find the `family` field.",
                              expect_command=r"grep\s+.*\"family\".*task-definition\.json"),
                    challenge("td-cpu",      "Find the `cpu` field.",
                              expect_command=r"grep\s+.*\"cpu\".*task-definition\.json"),
                    challenge("td-memory",   "Find the `memory` field.",
                              expect_command=r"grep\s+.*\"memory\".*task-definition\.json"),
                    challenge("td-image",    "Find the container `image:` URI.",
                              expect_command=r"grep\s+.*\"image\".*task-definition\.json"),
                    challenge("td-roles",    "Find every `Arn` IAM role reference.",
                              expect_command=r"grep\s+.*\"arn:aws:iam.*task-definition\.json"),
                    challenge("td-logs",     "Find the `logConfiguration:` block.",
                              expect_command=r"grep\s+.*\"logConfiguration\".*task-definition\.json"),
                    challenge("td-health",   "Find the `healthCheck:` block.",
                              expect_command=r"grep\s+.*\"healthCheck\".*task-definition\.json"),
                ],
            ),
            lab(
                "service",
                "🚀 Lab 2 · ECS service & rolling deploys",
                "## Goal\nGrep desired count, deploy %, networking.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("sv-cat",      "Print `service.yml`.", expect_command=r"^cat\s+.*service\.yml"),
                    challenge("sv-launch",   "Find `LaunchType: FARGATE`.",
                              expect_command=r"grep\s+.*LaunchType.*service\.yml"),
                    challenge("sv-desired",  "Find `DesiredCount:`.",
                              expect_command=r"grep\s+.*DesiredCount.*service\.yml"),
                    challenge("sv-min",      "Find `MinimumHealthyPercent`.",
                              expect_command=r"grep\s+.*MinimumHealthyPercent.*service\.yml"),
                    challenge("sv-max",      "Find `MaximumPercent`.",
                              expect_command=r"grep\s+.*MaximumPercent.*service\.yml"),
                    challenge("sv-subnets",  "Find the `Subnets:` array.",
                              expect_command=r"grep\s+.*Subnets:.*service\.yml"),
                    challenge("sv-lb",       "Find the `LoadBalancers:` block.",
                              expect_command=r"grep\s+.*LoadBalancers:.*service\.yml"),
                ],
            ),
            lab(
                "autoscaling",
                "📈 Lab 3 · Auto-scaling",
                "## Goal\nGrep target tracking + CPU.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("au-cat",      "Print `autoscaling.yml`.", expect_command=r"^cat\s+.*autoscaling\.yml"),
                    challenge("au-target",   "Find the `TargetValue:`.",
                              expect_command=r"grep\s+.*TargetValue.*autoscaling\.yml"),
                    challenge("au-cpu",      "Find the CPU metric type.",
                              expect_command=r"grep\s+.*CPUUtilization.*autoscaling\.yml"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# aws-sqs
# ---------------------------------------------------------------------------
def gen_aws_sqs() -> dict:
    scratch = "/home/student/sqs-lab"
    files = {
        "queues.yml": (
            "Resources:\n"
            "  OrdersQueue:\n"
            "    Type: AWS::SQS::Queue\n"
            "    Properties:\n"
            "      QueueName: orders-queue\n"
            "      VisibilityTimeout: 60\n"
            "      MessageRetentionPeriod: 345600   # 4 days\n"
            "      ReceiveMessageWaitTimeSeconds: 20  # long polling\n"
            "      RedrivePolicy:\n"
            "        deadLetterTargetArn: !GetAtt OrdersDLQ.Arn\n"
            "        maxReceiveCount: 3\n"
            "  OrdersDLQ:\n"
            "    Type: AWS::SQS::Queue\n"
            "    Properties:\n"
            "      QueueName: orders-dlq\n"
            "      MessageRetentionPeriod: 1209600  # 14 days\n"
            "  CriticalQueue:\n"
            "    Type: AWS::SQS::Queue\n"
            "    Properties:\n"
            "      QueueName: critical.fifo\n"
            "      FifoQueue: true\n"
            "      ContentBasedDeduplication: true\n"
        ),
        "consumer.py": (
            "import boto3\n"
            "sqs = boto3.client('sqs')\n"
            "QUEUE_URL = 'https://sqs.us-east-1.amazonaws.com/123/orders-queue'\n\n"
            "while True:\n"
            "    resp = sqs.receive_message(\n"
            "        QueueUrl=QUEUE_URL,\n"
            "        MaxNumberOfMessages=10,\n"
            "        WaitTimeSeconds=20,           # long poll\n"
            "        VisibilityTimeout=60,\n"
            "    )\n"
            "    for msg in resp.get('Messages', []):\n"
            "        try:\n"
            "            process(msg['Body'])\n"
            "            sqs.delete_message(QueueUrl=QUEUE_URL, ReceiptHandle=msg['ReceiptHandle'])\n"
            "        except Exception:\n"
            "            print('processing failed, message will return to queue')\n"
        ),
        "producer.py": (
            "import boto3, json\n"
            "sqs = boto3.client('sqs')\n"
            "sqs.send_message(\n"
            "    QueueUrl='https://sqs.us-east-1.amazonaws.com/123/orders-queue',\n"
            "    MessageBody=json.dumps({'id': 42, 'total': 100}),\n"
            "    MessageAttributes={'priority': {'StringValue': 'high', 'DataType': 'String'}},\n"
            ")\n"
        ),
    }
    return practice(
        intro=(
            "SQS message queues: standard vs FIFO, visibility timeout, long "
            "polling, dead-letter queues, max-receive count.  Inspect a "
            "complete producer/consumer plus the queue infra."
        ),
        labs=[
            lab(
                "queue-config",
                "📬 Lab 1 · Queue config & DLQ",
                "## Goal\nGrep queues, DLQ, FIFO, retention.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("q-cd",       f"Move into the SQS lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("q-cat",      "Print `queues.yml`.", expect_command=r"^cat\s+.*queues\.yml"),
                    challenge("q-name",     "Find every `QueueName:` declaration.",
                              expect_command=r"grep\s+.*QueueName:.*queues\.yml"),
                    challenge("q-vis",      "Find the `VisibilityTimeout:` setting.",
                              expect_command=r"grep\s+.*VisibilityTimeout.*queues\.yml"),
                    challenge("q-retention","Find every `MessageRetentionPeriod:` setting.",
                              expect_command=r"grep\s+.*MessageRetentionPeriod.*queues\.yml"),
                    challenge("q-long",     "Find the `ReceiveMessageWaitTimeSeconds:` (long polling).",
                              expect_command=r"grep\s+.*ReceiveMessageWaitTimeSeconds.*queues\.yml"),
                    challenge("q-redrive",  "Find the `RedrivePolicy:` block.",
                              expect_command=r"grep\s+.*RedrivePolicy.*queues\.yml"),
                    challenge("q-fifo",     "Find the FIFO queue settings (`FifoQueue: true`).",
                              expect_command=r"grep\s+.*FifoQueue.*queues\.yml"),
                ],
            ),
            lab(
                "consumer",
                "🛠 Lab 2 · Consumer loop",
                "## Goal\nGrep receive/process/delete pattern.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("cn-cat",      "Print `consumer.py`.", expect_command=r"^cat\s+.*consumer\.py"),
                    challenge("cn-receive", "Find the `receive_message(` call.",
                              expect_command=r"grep\s+.*receive_message.*consumer\.py"),
                    challenge("cn-max",     "Find the `MaxNumberOfMessages=` parameter.",
                              expect_command=r"grep\s+.*MaxNumberOfMessages.*consumer\.py"),
                    challenge("cn-wait",    "Find the `WaitTimeSeconds=` (long poll) parameter.",
                              expect_command=r"grep\s+.*WaitTimeSeconds.*consumer\.py"),
                    challenge("cn-delete",  "Find the `delete_message(` call.",
                              expect_command=r"grep\s+.*delete_message.*consumer\.py"),
                    challenge("cn-receipt", "Find the `ReceiptHandle` usage.",
                              expect_command=r"grep\s+.*ReceiptHandle.*consumer\.py"),
                ],
            ),
            lab(
                "producer",
                "📨 Lab 3 · Producer",
                "## Goal\nGrep send_message + attributes.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("p-cat",      "Print `producer.py`.", expect_command=r"^cat\s+.*producer\.py"),
                    challenge("p-send",     "Find the `send_message(` call.",
                              expect_command=r"grep\s+.*send_message.*producer\.py"),
                    challenge("p-attrs",    "Find the `MessageAttributes=` field.",
                              expect_command=r"grep\s+.*MessageAttributes.*producer\.py"),
                    challenge("p-body",     "Find the `MessageBody=` field.",
                              expect_command=r"grep\s+.*MessageBody.*producer\.py"),
                ],
            ),
        ],
    )


TOPIC_GENERATORS = {
    "aws-practitioner":     gen_aws_practitioner,
    "aws-lambda-deep-dive": gen_aws_lambda_deep_dive,
    "aws-mastery":          gen_aws_mastery,
    "aws-vpc-networking":   gen_aws_vpc_networking,
    "aws-rds-advanced":     gen_aws_rds_advanced,
    "aws-ecs-fargate":      gen_aws_ecs_fargate,
    "aws-sqs":              gen_aws_sqs,
}

