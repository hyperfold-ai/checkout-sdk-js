# ============================================================
# Hyperfold Checkout SDK — TypeSpec Build & Code Generation
# ============================================================

TS_SDK_DIR := sdk/typescript

VERSION := $(shell cat VERSION 2>/dev/null || echo "0.1.0")

GITHUB_REPO ?= hyperfold-ai/hyperfold-checkout-sdk-js

.PHONY: help all clean install validate build format \
        typespec-build typespec-format \
        sdk-ts sdk-idiomatic \
        bump-patch bump-minor bump-major publish-ts

help:
	@echo ""
	@echo "Hyperfold Checkout SDK — TypeSpec Build & Code Generation"
	@echo "========================================================="
	@echo ""
	@echo "Usage: make <target>"
	@echo ""
	@echo "Current version: $(VERSION)"
	@awk '/^# ── /{sub(/^# ── /,""); sub(/ ──.*$$/,""); printf "\n\033[1m%s:\033[0m\n", $$0; next} \
	      /^[a-zA-Z_-]+:.*##/{split($$0,a,":.*## "); printf "  \033[36m%-24s\033[0m %s\n", a[1], a[2]}' $(MAKEFILE_LIST)
	@echo ""

all: build

# ── TypeSpec Operations ─────────────────────────────────

install: ## Install dependencies (via pnpm)
	@command -v pnpm >/dev/null 2>&1 || { echo "pnpm not found. Install with: npm i -g pnpm"; exit 1; }
	pnpm install
	@echo "Dependencies installed."

typespec-build: ## Compile TypeSpec → OpenAPI spec in spec/
	@echo "==> Compiling TypeSpec models..."
	cd typespec && pnpm build
	@echo "==> OpenAPI spec generated at spec/openapi.yaml"

typespec-format: ## Format .tsp files
	cd typespec && pnpm format

validate: typespec-build ## Validate TypeSpec models (compiles to check for errors)

build: typespec-build ## Build OpenAPI spec from TypeSpec models

format: typespec-format ## Format TypeSpec files

clean: ## Remove generated artifacts
	rm -rf spec/
	rm -rf $(TS_SDK_DIR)/dist/ $(TS_SDK_DIR)/src/schema.d.ts

# ── TypeScript SDK ────────────────────────────────────────

sdk-ts: typespec-build ## Generate types + build @hyperfold-ai/checkout-sdk TypeScript package
	@echo "==> Building @hyperfold-ai/checkout-sdk..."
	cd $(TS_SDK_DIR) && pnpm build
	@echo "==> @hyperfold-ai/checkout-sdk built at $(TS_SDK_DIR)/dist/"

# ── Idiomatic SDK (via Claude) ────────────────────────────

sdk-idiomatic: sdk-ts ## Update idiomatic SDK wrapper via Claude (reads schema, updates resource files)
	@command -v claude >/dev/null 2>&1 || { echo "claude CLI not found. Install from: https://docs.anthropic.com/en/docs/claude-code"; exit 1; }
	@echo "==> Updating idiomatic SDK wrapper..."
	claude -p "/project:update-sdk" --allowedTools 'Read,Write,Edit,Glob,Grep,Bash(npx tsc --noEmit)'
	@echo "==> Idiomatic SDK updated"

# ── Versioning ───────────────────────────────────────────

bump-patch: ## Bump patch version (e.g., 0.1.0 → 0.1.1)
	@NEW_VERSION=$$(node -e " \
		var v = '$(VERSION)'.split('.'); \
		v[2] = parseInt(v[2]) + 1; \
		console.log(v.join('.')); \
		") && $(MAKE) _set-version NEW_VERSION=$$NEW_VERSION

bump-minor: ## Bump minor version (e.g., 0.1.0 → 0.2.0)
	@NEW_VERSION=$$(node -e " \
		var v = '$(VERSION)'.split('.'); \
		v[1] = parseInt(v[1]) + 1; \
		v[2] = 0; \
		console.log(v.join('.')); \
		") && $(MAKE) _set-version NEW_VERSION=$$NEW_VERSION

bump-major: ## Bump major version (e.g., 0.1.0 → 1.0.0)
	@NEW_VERSION=$$(node -e " \
		var v = '$(VERSION)'.split('.'); \
		v[0] = parseInt(v[0]) + 1; \
		v[1] = 0; \
		v[2] = 0; \
		console.log(v.join('.')); \
		") && $(MAKE) _set-version NEW_VERSION=$$NEW_VERSION

_set-version:
	@echo "==> Bumping version: $(VERSION) → $(NEW_VERSION)"
	@echo "$(NEW_VERSION)" > VERSION
	@node -e " \
		var fs = require('fs'); \
		var pkg = JSON.parse(fs.readFileSync('$(TS_SDK_DIR)/package.json', 'utf8')); \
		pkg.version = '$(NEW_VERSION)'; \
		fs.writeFileSync('$(TS_SDK_DIR)/package.json', JSON.stringify(pkg, null, 2) + '\n'); \
	"
	@echo "==> Updated to $(NEW_VERSION) in:"
	@echo "    - VERSION"
	@echo "    - $(TS_SDK_DIR)/package.json"

# ── Publishing ───────────────────────────────────────────

publish-ts: sdk-ts ## Publish @hyperfold-ai/checkout-sdk to GitHub Packages (npm)
	@test -n "$(GITHUB_TOKEN)" || (echo "ERROR: GITHUB_TOKEN is not set. Export it before publishing." && exit 1)
	@echo "==> Configuring npm for GitHub Packages..."
	@echo "@hyperfold-ai:registry=https://npm.pkg.github.com" > .npmrc
	@echo "//npm.pkg.github.com/:_authToken=$(GITHUB_TOKEN)" >> .npmrc
	@echo "==> Publishing @hyperfold-ai/checkout-sdk..."
	@cp $(TS_SDK_DIR)/package.json $(TS_SDK_DIR)/package.json.bak
	@node -e " \
		var fs = require('fs'); \
		var pkg = JSON.parse(fs.readFileSync('$(TS_SDK_DIR)/package.json', 'utf8')); \
		pkg.repository = { type: 'git', url: 'https://github.com/$(GITHUB_REPO).git' }; \
		pkg.publishConfig = { registry: 'https://npm.pkg.github.com' }; \
		fs.writeFileSync('$(TS_SDK_DIR)/package.json', JSON.stringify(pkg, null, 2) + '\n'); \
	"
	cp $(CURDIR)/.npmrc $(TS_SDK_DIR)/.npmrc
	cd $(TS_SDK_DIR) && npm publish --registry=https://npm.pkg.github.com
	@mv $(TS_SDK_DIR)/package.json.bak $(TS_SDK_DIR)/package.json
	@rm -f $(TS_SDK_DIR)/.npmrc
	@echo "==> @hyperfold-ai/checkout-sdk@$(VERSION) published to GitHub Packages"
