(function () {
  "use strict";
  var module = { exports: {} };

var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  after: () => after,
  before: () => before,
  instead: () => instead,
  unpatchAll: () => resetPatches
});
module.exports = __toCommonJS(index_exports);

// src/shared.ts
var patchTypes = ["a", "b", "i"];
var patchedFunctions;
var resetPatches = () => patchedFunctions = /* @__PURE__ */ new WeakMap();
resetPatches();

// src/hook.ts
function hook_default(patchedFunc, origFunc, funcArgs, ctxt) {
  const patch = patchedFunctions.get(patchedFunc);
  if (!patch) return origFunc(...funcArgs);
  for (const hook of patch.b.values()) {
    const maybefuncArgs = hook.call(ctxt, funcArgs);
    if (Array.isArray(maybefuncArgs)) funcArgs = maybefuncArgs;
  }
  let workingRetVal = [...patch.i.values()].reduce(
    (prev, current) => (...args) => current.call(ctxt, args, prev),
    origFunc
  )(...funcArgs);
  for (const hook of patch.a.values())
    workingRetVal = hook.call(ctxt, funcArgs, workingRetVal) ?? workingRetVal;
  for (const cleanup of patch.c) cleanup();
  patch.c = [];
  return workingRetVal;
}

// src/unpatch.ts
function unpatch(patchRef, hookId, type) {
  const patch = patchRef.deref();
  if (!patch || !patch[type].delete(hookId)) return false;
  const funcParent = patch.p.deref();
  if (funcParent && patchTypes.every((t) => patch[t].size === 0)) {
    const funcName = patch.n;
    patchedFunctions.delete(funcParent[funcName]);
    if (!Reflect.defineProperty(funcParent, funcName, {
      value: patch.o,
      writable: true,
      configurable: true
    }))
      funcParent[funcName] = patch.o;
  }
  return true;
}

// src/getPatchFunc.ts
var getPatchFunc_default = (patchType) => (funcName, funcParent, callback, oneTime = false) => {
  let origFunc = funcParent[funcName];
  if (typeof origFunc !== "function")
    throw new Error(
      `${String(funcName)} is not a function in ${funcParent.constructor.name}`
    );
  let funcPatch = patchedFunctions.get(origFunc);
  if (!funcPatch) {
    funcPatch = {
      n: funcName,
      o: origFunc,
      p: new WeakRef(funcParent),
      c: [],
      b: /* @__PURE__ */ new Map(),
      i: /* @__PURE__ */ new Map(),
      a: /* @__PURE__ */ new Map()
    };
    const replaceProxy = new Proxy(origFunc, {
      apply: (_, ctxt, args) => runHook(ctxt, args, false),
      construct: (_, args) => runHook(origFunc, args, true),
      // @ts-expect-error this is manual minification. if you don't like it, kick rocks.
      get: (target, prop, receiver, resolvedProp) => (resolvedProp = Reflect.get(target, prop, receiver), resolvedProp == unpatch.toString ? resolvedProp.bind(origFunc) : resolvedProp)
    });
    const runHook = (ctxt, args, construct) => hook_default(
      replaceProxy,
      (...args2) => construct ? Reflect.construct(origFunc, args2, ctxt) : origFunc.apply(ctxt, args2),
      args,
      ctxt
    );
    patchedFunctions.set(replaceProxy, funcPatch);
    if (!Reflect.defineProperty(funcParent, funcName, {
      value: replaceProxy,
      configurable: true,
      writable: true
    }))
      funcParent[funcName] = replaceProxy;
  }
  const hookId = /* @__PURE__ */ Symbol();
  const funcPatchRef = new WeakRef(funcPatch);
  const unpatchThisPatch = () => unpatch(funcPatchRef, hookId, patchType);
  if (oneTime) funcPatch.c.push(unpatchThisPatch);
  funcPatch[patchType].set(hookId, callback);
  return unpatchThisPatch;
};

// src/index.ts
var before = getPatchFunc_default("b");
var instead = getPatchFunc_default("i");
var after = getPatchFunc_default("a");
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  after,
  before,
  instead,
  unpatchAll
});

  SPINE.spitroast = module.exports;
})();
