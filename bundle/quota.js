(function () {
  "use strict";

  SPINE.registerMod("quota-unlimited", function (spine) {
    var KEY = "@downloads:quotaOverride";

    try { spine.storage.set(KEY, "off"); } catch (e) {}

    var find = spine.metro.find;
    var byProps = spine.metro.byProps;
    var patchObject = spine.metro.patchObject;

    var config = null;
    var quota = null;
    try { config = find(byProps(["setLocalQuotaOverride"])); } catch (e) {}
    if (config && config.module && typeof config.module.setLocalQuotaOverride === "function") {
      try { config.module.setLocalQuotaOverride("off"); } catch (e) {}
    }

    function state() {
      return {
        date: String(new Date().toISOString()).slice(0, 10),
        used: 0,
        bonus: 0,
        limit: Infinity,
        rewardBonus: 0,
        capped: false,
        remaining: Infinity,
        isMember: false
      };
    }

    try { quota = find(byProps(["reserveDownloadQuota", "getDownloadQuotaState"])); } catch (e) {}
    if (!quota || !quota.module) {
      return { applied: false, reason: "DownloadQuotaService nao encontrado" };
    }

    var u1 = patchObject(quota.module, "reserveDownloadQuota", {
      instead: function (args, orig) {
        return Promise.resolve({ allowed: Number(args[0]) || 1, state: state() });
      }
    });
    var u2 = patchObject(quota.module, "getDownloadQuotaState", {
      instead: function () { return Promise.resolve(state()); }
    });
    var u3 = patchObject(quota.module, "getCachedDownloadQuotaState", {
      instead: function () { return state(); }
    });

    return {
      applied: true,
      unpatch: function () { u1(); u2(); u3(); }
    };
  });
})();
