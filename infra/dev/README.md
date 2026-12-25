# `pucca-avatar-studio` (`dev`) infrastructure

Deploys the public **Azure Static Web Apps — Free** site for Pucca Playroom.
There is no backend, database, container registry, or user-data storage.

## Guardrails

- **Cost ceiling:** Free SKU (`$0/month`); Azure stops serving if the 100 GB/month
  subscription quota is exceeded.
- **Region:** Control plane uses `eastasia` under the narrow `lz-audit-location`
  exception for `Microsoft.Web/staticSites` (`australiaeast` and `global` are
  not supported by Static Web Apps).
- **Secrets:** No credentials, tenant IDs, or subscription IDs are stored in
  this repository. `tenant_id`, `subscription_id`, and `owner_tag` are supplied
  only in the HCP Terraform workspace (`auto-apply: false`, separate Entra OIDC
  `plan`/`apply` identities).
- **Deployment:** Static assets in `dist/` are deployed by
  `.github/workflows/deploy-web.yml` using the deployment token stored only in
  the protected `dev` GitHub Environment (never available to pull requests).

## Offline checks

```sh
terraform -chdir=infra/dev fmt -check -recursive -diff
terraform -chdir=infra/dev init -backend=false -input=false
terraform -chdir=infra/dev validate
terraform -chdir=infra/dev test
```
