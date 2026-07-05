BUILD_DIR    := dist
PLUGIN_NAME  := random-game-picker
PLUGIN_DIR   := $(PLUGIN_NAME)
OUTPUT_DIR   := out

.PHONY: all build clean deploy deploy-zip

all: build

build:
	pnpm install
	pnpm run build

clean:
	rm -rf $(BUILD_DIR) $(OUTPUT_DIR) node_modules

# Prepare the plugin files for deployment
$(OUTPUT_DIR)/$(PLUGIN_DIR):
	mkdir -p $(OUTPUT_DIR)/$(PLUGIN_DIR)
	cp -r $(BUILD_DIR) $(OUTPUT_DIR)/$(PLUGIN_DIR)/
	cp main.py plugin.json package.json $(OUTPUT_DIR)/$(PLUGIN_DIR)/

$(OUTPUT_DIR)/$(PLUGIN_NAME).zip: $(OUTPUT_DIR)/$(PLUGIN_DIR)
	cd $(OUTPUT_DIR) && zip -r $(PLUGIN_NAME).zip $(PLUGIN_DIR)

# Create a deployable zip (install via Decky: Install from ZIP)
deploy-zip: build $(OUTPUT_DIR)/$(PLUGIN_NAME).zip
	@echo "=== Plugin packaged: $(OUTPUT_DIR)/$(PLUGIN_NAME).zip ==="

# Deploy via scp (replace ALLY_IP with your ROG Ally's IP)
deploy: build $(OUTPUT_DIR)/$(PLUGIN_DIR)
	@read -p "ROG Ally IP: " ALLY_IP; \
	scp -r $(OUTPUT_DIR)/$(PLUGIN_DIR)/* deck@$$ALLY_IP:~/homebrew/plugins/$(PLUGIN_DIR)/
	@echo "=== Deployed to ROG Ally at $$ALLY_IP ==="
	@echo "Reload Decky: Settings → Developer → Reload plugins"
