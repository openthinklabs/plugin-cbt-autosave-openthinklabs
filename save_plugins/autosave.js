import pluginFactory from "taoTests/runner/plugin";
import __ from 'i18n';

/**
 * Returns the configured plugin
 */
export default pluginFactory({
  name: "autoSave",

  init: function init() {
    var self = this;
    var areaBroker = this.getAreaBroker();

    this.timer = null;
    this.endTime = null;

    var clearTimer = function clearTimer() {
      if (self.timer) {
        window.clearInterval(self.timer);
        self.timer = null;
      }
    };

    this.clearTimer = clearTimer;

    this.button = areaBroker.getToolbox().createEntry({
      control: "autoSave",
      text: __('Auto Save'),
      title: __('Auto Save'),
      icon: "clock",
    });

    //this.getTestRunner().on('loaditem', function(){
    this.getTestRunner()
      .on("enabletools loaditem", function () {
        clearTimer();

        if (document.querySelector(".qti-extendedTextInteraction")) {
          var testContext = self.getTestRunner().getTestContext();
          var testPartId = testContext.testPartId;
          var sectionId = testContext.sectionId;
          var itemIdentifier = testContext.itemIdentifier;

          var testMap = self.getTestRunner().getTestMap();
          var categories =
            testMap.parts[testPartId].sections[sectionId].items[itemIdentifier]
              .categories;

          self.endTime = new Date().getTime() + 300000; //autosave every 5 minutes

          //if(categories.includes('autoSave')){

          //if allow skip enable, hide the button #UKP requirement
          if($('[data-control=skip]').length) {
            $('[data-control=skip]').remove();
          }

          self.show();

          var updateCountdown = function updateCountdown() {
            var now = new Date().getTime();
            var distance = self.endTime - now;
            var el = document.querySelector('li[data-control="autoSave"]');

            if (distance <= 0) {
              clearTimer();

              var testRunner = self.getTestRunner();
              var currentContext = testRunner.getTestContext();
              if (
                !currentContext ||
                typeof currentContext["itemPosition"] === "undefined" ||
                !testRunner.getItemState(currentContext.itemIdentifier, "ready")
              ) {
                return;
              }

              if (el) {
                el.innerHTML = __('Autosaving..');
              }

              self.disable();
              testRunner.trigger("disablenav disabletools");
              testRunner.jump(currentContext["itemPosition"], "item");
              return;
            }

            var minutes = Math.floor(distance / (1000 * 60));
            var seconds = Math.floor((distance % (1000 * 60)) / 1000);

            if (el) {
              el.innerHTML =
                __('Autosave in') + " " + minutes + "m " + seconds + "s";
            }
          };

          updateCountdown();
          self.timer = window.setInterval(updateCountdown, 1000);
        } else {
          self.hide();
        }
      })
      .on("disabletools unloaditem unrenderitem move skip next previous jump", function () {
        clearTimer();
        self.disable();
      });
  },

  render: function render() {},

  destroy: function destroy() {
    if (this.clearTimer) {
      this.clearTimer();
    }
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
