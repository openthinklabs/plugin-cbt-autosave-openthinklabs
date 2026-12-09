import pluginFactory from "taoTests/runner/plugin";
import __ from 'i18n';

/**
 * Returns the configured plugin
 */
export default pluginFactory({
  name: "saveButton",

  init: function init() {
    var self = this;
    var testRunner = this.getTestRunner();
    var areaBroker = this.getAreaBroker();
    var isSaving = false;

    this.button = areaBroker.getToolbox().createEntry({
      control: "saveQuestion",
      text: __('Save Question'),
      title: __('Save Question'),
      icon: "Save",
    });

    this.button.on("click", function (e) {
      e.preventDefault();

      if (isSaving || !self.getState("enabled") || self.button.is("disabled")) {
        return;
      }

      var testData = testRunner.getTestContext();
      if (
        !testData ||
        typeof testData["itemPosition"] === "undefined" ||
        !testRunner.getItemState(testData.itemIdentifier, "ready")
      ) {
        return;
      }

      isSaving = true;
      self.disable();
      testRunner.trigger("disablenav disabletools");
      testRunner.jump(testData["itemPosition"], "item");
    });

    this.disable();
    this.hide();

    testRunner
      .on("enabletools renderitem", function () {
        isSaving = false;

        var testContext = testRunner.getTestContext();
        var testPartId = testContext.testPartId;
        var sectionId = testContext.sectionId;
        var itemIdentifier = testContext.itemIdentifier;

        var testMap = testRunner.getTestMap();
        var categories =
          testMap.parts[testPartId].sections[sectionId].items[itemIdentifier]
            .categories;

        if (document.querySelector(".qti-extendedTextInteraction")) {
          self.show();
          self.enable();
        } else {
          self.disable();
          self.hide();
        }
      })
      .on("disabletools unloaditem move skip next previous", function () {
        isSaving = true;
        self.disable();
        self.hide();
      })
      .on("resumeitem error", function () {
        isSaving = false;
      });
  },

  render: function render() {},

  destroy: function destroy() {
    if (this.button && typeof this.button.off === "function") {
      this.button.off("click");
    }
  },

  enable: function enable() {
    this.button.enable();
  },

  disable: function disable() {
    this.button.disable();
  },

  show: function show() {
    this.button.show();
  },

  hide: function hide() {
    this.button.hide();
  },
});
