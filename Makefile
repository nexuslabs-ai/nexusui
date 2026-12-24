.DEFAULT_GOAL := help

.PHONY: help setup fresh clean dev dev-all build \
        lint typecheck verify \
        up down serve publish

help: ## Show this help (default)
	@echo ""
	@echo "NexusUI design system — make targets"
	@echo "Usage: make <target>"
	@echo ""
	@awk 'BEGIN{FS=":.*## "}/^[a-zA-Z0-9_-]+:.*## /{printf "  \033[36m%-12s\033[0m %s\n",$$1,$$2}' $(MAKEFILE_LIST)
	@echo ""

# ── Setup / lifecycle ─────────────────────────────────────────────────────────

setup: ## First-time setup: install deps + the Playwright browsers tests run in
	pnpm install
	pnpm exec playwright install chromium firefox webkit
	@echo ""
	@echo "Setup complete. Try: make dev  (Storybook) | make up (docs-mcp)"

fresh: ## Nuke & rebuild: clean + install + build
	pnpm clean
	pnpm install
	pnpm build

clean: ## Stop docs-mcp, remove build outputs + node_modules
	-pnpm docs:stop
	pnpm clean

# ── Dev servers (turbo-orchestrated) ──────────────────────────────────────────

dev: ## Storybook — the primary component-dev surface
	pnpm turbo storybook --filter=@nexusui-so/react-ui

dev-all: ## Everything: storybook + package watchers (turbo)
	pnpm turbo dev storybook

# ── Build ─────────────────────────────────────────────────────────────────────

build: ## Build all packages (turbo)
	pnpm build

# ── Test & quality ─────────────────────────────────────────────────────────────

lint: ## ESLint — no warnings allowed
	pnpm lint

typecheck: ## TypeScript check across packages
	pnpm typecheck

verify: ## Full pre-push gate: lint + format + typecheck + test
	pnpm lint
	pnpm format:check
	pnpm typecheck
	pnpm test

# ── Docs MCP ──────────────────────────────────────────────────────────────────

up: ## Pull + run the published docs-mcp image (teammates)
	pnpm docs:pull
	pnpm docs:start

down: ## Stop the docs-mcp container
	-pnpm docs:stop

serve: ## Run a local docs-mcp server for indexing (maintainer)
	pnpm docs:serve

publish: ## Login + export + build + push the docs-mcp image to GHCR (maintainer)
	pnpm docs:login
	pnpm docs:publish
