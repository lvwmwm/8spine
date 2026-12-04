(function () {
  "use strict";

  var spitroast = SPINE.spitroast;

  SPINE.patcher = {
    before: spitroast.before,
    after: spitroast.after,
    instead: spitroast.instead,
    unpatchAll: spitroast.unpatchAll
  };
})();
