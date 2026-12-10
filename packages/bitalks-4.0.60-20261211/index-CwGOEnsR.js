function getDefaultExportFromCjs(x) {
  return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, "default") ? x["default"] : x;
}
var jsxRuntime = { exports: {} };
var reactJsxRuntime_production = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var hasRequiredReactJsxRuntime_production;
function requireReactJsxRuntime_production() {
  if (hasRequiredReactJsxRuntime_production) return reactJsxRuntime_production;
  hasRequiredReactJsxRuntime_production = 1;
  var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
  function jsxProd(type, config, maybeKey) {
    var key = null;
    void 0 !== maybeKey && (key = "" + maybeKey);
    void 0 !== config.key && (key = "" + config.key);
    if ("key" in config) {
      maybeKey = {};
      for (var propName in config)
        "key" !== propName && (maybeKey[propName] = config[propName]);
    } else maybeKey = config;
    config = maybeKey.ref;
    return {
      $$typeof: REACT_ELEMENT_TYPE,
      type,
      key,
      ref: void 0 !== config ? config : null,
      props: maybeKey
    };
  }
  reactJsxRuntime_production.Fragment = REACT_FRAGMENT_TYPE;
  reactJsxRuntime_production.jsx = jsxProd;
  reactJsxRuntime_production.jsxs = jsxProd;
  return reactJsxRuntime_production;
}
var hasRequiredJsxRuntime;
function requireJsxRuntime() {
  if (hasRequiredJsxRuntime) return jsxRuntime.exports;
  hasRequiredJsxRuntime = 1;
  {
    jsxRuntime.exports = requireReactJsxRuntime_production();
  }
  return jsxRuntime.exports;
}
var jsxRuntimeExports = requireJsxRuntime();
var client = { exports: {} };
var reactDomClient_production = {};
var scheduler = { exports: {} };
var scheduler_production = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var hasRequiredScheduler_production;
function requireScheduler_production() {
  if (hasRequiredScheduler_production) return scheduler_production;
  hasRequiredScheduler_production = 1;
  (function(exports) {
    function push(heap, node) {
      var index = heap.length;
      heap.push(node);
      a: for (; 0 < index; ) {
        var parentIndex = index - 1 >>> 1, parent = heap[parentIndex];
        if (0 < compare(parent, node))
          heap[parentIndex] = node, heap[index] = parent, index = parentIndex;
        else break a;
      }
    }
    function peek(heap) {
      return 0 === heap.length ? null : heap[0];
    }
    function pop(heap) {
      if (0 === heap.length) return null;
      var first = heap[0], last = heap.pop();
      if (last !== first) {
        heap[0] = last;
        a: for (var index = 0, length = heap.length, halfLength = length >>> 1; index < halfLength; ) {
          var leftIndex = 2 * (index + 1) - 1, left = heap[leftIndex], rightIndex = leftIndex + 1, right = heap[rightIndex];
          if (0 > compare(left, last))
            rightIndex < length && 0 > compare(right, left) ? (heap[index] = right, heap[rightIndex] = last, index = rightIndex) : (heap[index] = left, heap[leftIndex] = last, index = leftIndex);
          else if (rightIndex < length && 0 > compare(right, last))
            heap[index] = right, heap[rightIndex] = last, index = rightIndex;
          else break a;
        }
      }
      return first;
    }
    function compare(a, b) {
      var diff = a.sortIndex - b.sortIndex;
      return 0 !== diff ? diff : a.id - b.id;
    }
    exports.unstable_now = void 0;
    if ("object" === typeof performance && "function" === typeof performance.now) {
      var localPerformance = performance;
      exports.unstable_now = function() {
        return localPerformance.now();
      };
    } else {
      var localDate = Date, initialTime = localDate.now();
      exports.unstable_now = function() {
        return localDate.now() - initialTime;
      };
    }
    var taskQueue = [], timerQueue = [], taskIdCounter = 1, currentTask = null, currentPriorityLevel = 3, isPerformingWork = false, isHostCallbackScheduled = false, isHostTimeoutScheduled = false, needsPaint = false, localSetTimeout = "function" === typeof setTimeout ? setTimeout : null, localClearTimeout = "function" === typeof clearTimeout ? clearTimeout : null, localSetImmediate = "undefined" !== typeof setImmediate ? setImmediate : null;
    function advanceTimers(currentTime) {
      for (var timer = peek(timerQueue); null !== timer; ) {
        if (null === timer.callback) pop(timerQueue);
        else if (timer.startTime <= currentTime)
          pop(timerQueue), timer.sortIndex = timer.expirationTime, push(taskQueue, timer);
        else break;
        timer = peek(timerQueue);
      }
    }
    function handleTimeout(currentTime) {
      isHostTimeoutScheduled = false;
      advanceTimers(currentTime);
      if (!isHostCallbackScheduled)
        if (null !== peek(taskQueue))
          isHostCallbackScheduled = true, isMessageLoopRunning || (isMessageLoopRunning = true, schedulePerformWorkUntilDeadline());
        else {
          var firstTimer = peek(timerQueue);
          null !== firstTimer && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
        }
    }
    var isMessageLoopRunning = false, taskTimeoutID = -1, frameInterval = 5, startTime = -1;
    function shouldYieldToHost() {
      return needsPaint ? true : exports.unstable_now() - startTime < frameInterval ? false : true;
    }
    function performWorkUntilDeadline() {
      needsPaint = false;
      if (isMessageLoopRunning) {
        var currentTime = exports.unstable_now();
        startTime = currentTime;
        var hasMoreWork = true;
        try {
          a: {
            isHostCallbackScheduled = false;
            isHostTimeoutScheduled && (isHostTimeoutScheduled = false, localClearTimeout(taskTimeoutID), taskTimeoutID = -1);
            isPerformingWork = true;
            var previousPriorityLevel = currentPriorityLevel;
            try {
              b: {
                advanceTimers(currentTime);
                for (currentTask = peek(taskQueue); null !== currentTask && !(currentTask.expirationTime > currentTime && shouldYieldToHost()); ) {
                  var callback = currentTask.callback;
                  if ("function" === typeof callback) {
                    currentTask.callback = null;
                    currentPriorityLevel = currentTask.priorityLevel;
                    var continuationCallback = callback(
                      currentTask.expirationTime <= currentTime
                    );
                    currentTime = exports.unstable_now();
                    if ("function" === typeof continuationCallback) {
                      currentTask.callback = continuationCallback;
                      advanceTimers(currentTime);
                      hasMoreWork = true;
                      break b;
                    }
                    currentTask === peek(taskQueue) && pop(taskQueue);
                    advanceTimers(currentTime);
                  } else pop(taskQueue);
                  currentTask = peek(taskQueue);
                }
                if (null !== currentTask) hasMoreWork = true;
                else {
                  var firstTimer = peek(timerQueue);
                  null !== firstTimer && requestHostTimeout(
                    handleTimeout,
                    firstTimer.startTime - currentTime
                  );
                  hasMoreWork = false;
                }
              }
              break a;
            } finally {
              currentTask = null, currentPriorityLevel = previousPriorityLevel, isPerformingWork = false;
            }
            hasMoreWork = void 0;
          }
        } finally {
          hasMoreWork ? schedulePerformWorkUntilDeadline() : isMessageLoopRunning = false;
        }
      }
    }
    var schedulePerformWorkUntilDeadline;
    if ("function" === typeof localSetImmediate)
      schedulePerformWorkUntilDeadline = function() {
        localSetImmediate(performWorkUntilDeadline);
      };
    else if ("undefined" !== typeof MessageChannel) {
      var channel = new MessageChannel(), port = channel.port2;
      channel.port1.onmessage = performWorkUntilDeadline;
      schedulePerformWorkUntilDeadline = function() {
        port.postMessage(null);
      };
    } else
      schedulePerformWorkUntilDeadline = function() {
        localSetTimeout(performWorkUntilDeadline, 0);
      };
    function requestHostTimeout(callback, ms) {
      taskTimeoutID = localSetTimeout(function() {
        callback(exports.unstable_now());
      }, ms);
    }
    exports.unstable_IdlePriority = 5;
    exports.unstable_ImmediatePriority = 1;
    exports.unstable_LowPriority = 4;
    exports.unstable_NormalPriority = 3;
    exports.unstable_Profiling = null;
    exports.unstable_UserBlockingPriority = 2;
    exports.unstable_cancelCallback = function(task) {
      task.callback = null;
    };
    exports.unstable_forceFrameRate = function(fps) {
      0 > fps || 125 < fps ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : frameInterval = 0 < fps ? Math.floor(1e3 / fps) : 5;
    };
    exports.unstable_getCurrentPriorityLevel = function() {
      return currentPriorityLevel;
    };
    exports.unstable_next = function(eventHandler) {
      switch (currentPriorityLevel) {
        case 1:
        case 2:
        case 3:
          var priorityLevel = 3;
          break;
        default:
          priorityLevel = currentPriorityLevel;
      }
      var previousPriorityLevel = currentPriorityLevel;
      currentPriorityLevel = priorityLevel;
      try {
        return eventHandler();
      } finally {
        currentPriorityLevel = previousPriorityLevel;
      }
    };
    exports.unstable_requestPaint = function() {
      needsPaint = true;
    };
    exports.unstable_runWithPriority = function(priorityLevel, eventHandler) {
      switch (priorityLevel) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          priorityLevel = 3;
      }
      var previousPriorityLevel = currentPriorityLevel;
      currentPriorityLevel = priorityLevel;
      try {
        return eventHandler();
      } finally {
        currentPriorityLevel = previousPriorityLevel;
      }
    };
    exports.unstable_scheduleCallback = function(priorityLevel, callback, options) {
      var currentTime = exports.unstable_now();
      "object" === typeof options && null !== options ? (options = options.delay, options = "number" === typeof options && 0 < options ? currentTime + options : currentTime) : options = currentTime;
      switch (priorityLevel) {
        case 1:
          var timeout = -1;
          break;
        case 2:
          timeout = 250;
          break;
        case 5:
          timeout = 1073741823;
          break;
        case 4:
          timeout = 1e4;
          break;
        default:
          timeout = 5e3;
      }
      timeout = options + timeout;
      priorityLevel = {
        id: taskIdCounter++,
        callback,
        priorityLevel,
        startTime: options,
        expirationTime: timeout,
        sortIndex: -1
      };
      options > currentTime ? (priorityLevel.sortIndex = options, push(timerQueue, priorityLevel), null === peek(taskQueue) && priorityLevel === peek(timerQueue) && (isHostTimeoutScheduled ? (localClearTimeout(taskTimeoutID), taskTimeoutID = -1) : isHostTimeoutScheduled = true, requestHostTimeout(handleTimeout, options - currentTime))) : (priorityLevel.sortIndex = timeout, push(taskQueue, priorityLevel), isHostCallbackScheduled || isPerformingWork || (isHostCallbackScheduled = true, isMessageLoopRunning || (isMessageLoopRunning = true, schedulePerformWorkUntilDeadline())));
      return priorityLevel;
    };
    exports.unstable_shouldYield = shouldYieldToHost;
    exports.unstable_wrapCallback = function(callback) {
      var parentPriorityLevel = currentPriorityLevel;
      return function() {
        var previousPriorityLevel = currentPriorityLevel;
        currentPriorityLevel = parentPriorityLevel;
        try {
          return callback.apply(this, arguments);
        } finally {
          currentPriorityLevel = previousPriorityLevel;
        }
      };
    };
  })(scheduler_production);
  return scheduler_production;
}
var hasRequiredScheduler;
function requireScheduler() {
  if (hasRequiredScheduler) return scheduler.exports;
  hasRequiredScheduler = 1;
  {
    scheduler.exports = requireScheduler_production();
  }
  return scheduler.exports;
}
var react = { exports: {} };
var react_production = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var hasRequiredReact_production;
function requireReact_production() {
  if (hasRequiredReact_production) return react_production;
  hasRequiredReact_production = 1;
  var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
  function getIteratorFn(maybeIterable) {
    if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
    maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
    return "function" === typeof maybeIterable ? maybeIterable : null;
  }
  var ReactNoopUpdateQueue = {
    isMounted: function() {
      return false;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, assign = Object.assign, emptyObject = {};
  function Component(props, context, updater) {
    this.props = props;
    this.context = context;
    this.refs = emptyObject;
    this.updater = updater || ReactNoopUpdateQueue;
  }
  Component.prototype.isReactComponent = {};
  Component.prototype.setState = function(partialState, callback) {
    if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, partialState, callback, "setState");
  };
  Component.prototype.forceUpdate = function(callback) {
    this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
  };
  function ComponentDummy() {
  }
  ComponentDummy.prototype = Component.prototype;
  function PureComponent(props, context, updater) {
    this.props = props;
    this.context = context;
    this.refs = emptyObject;
    this.updater = updater || ReactNoopUpdateQueue;
  }
  var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
  pureComponentPrototype.constructor = PureComponent;
  assign(pureComponentPrototype, Component.prototype);
  pureComponentPrototype.isPureReactComponent = true;
  var isArrayImpl = Array.isArray;
  function noop2() {
  }
  var ReactSharedInternals = { H: null, A: null, T: null, S: null }, hasOwnProperty = Object.prototype.hasOwnProperty;
  function ReactElement(type, key, props) {
    var refProp = props.ref;
    return {
      $$typeof: REACT_ELEMENT_TYPE,
      type,
      key,
      ref: void 0 !== refProp ? refProp : null,
      props
    };
  }
  function cloneAndReplaceKey(oldElement, newKey) {
    return ReactElement(oldElement.type, newKey, oldElement.props);
  }
  function isValidElement(object) {
    return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
  }
  function escape(key) {
    var escaperLookup = { "=": "=0", ":": "=2" };
    return "$" + key.replace(/[=:]/g, function(match) {
      return escaperLookup[match];
    });
  }
  var userProvidedKeyEscapeRegex = /\/+/g;
  function getElementKey(element, index) {
    return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
  }
  function resolveThenable(thenable) {
    switch (thenable.status) {
      case "fulfilled":
        return thenable.value;
      case "rejected":
        throw thenable.reason;
      default:
        switch ("string" === typeof thenable.status ? thenable.then(noop2, noop2) : (thenable.status = "pending", thenable.then(
          function(fulfilledValue) {
            "pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
          },
          function(error) {
            "pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
          }
        )), thenable.status) {
          case "fulfilled":
            return thenable.value;
          case "rejected":
            throw thenable.reason;
        }
    }
    throw thenable;
  }
  function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
    var type = typeof children;
    if ("undefined" === type || "boolean" === type) children = null;
    var invokeCallback = false;
    if (null === children) invokeCallback = true;
    else
      switch (type) {
        case "bigint":
        case "string":
        case "number":
          invokeCallback = true;
          break;
        case "object":
          switch (children.$$typeof) {
            case REACT_ELEMENT_TYPE:
            case REACT_PORTAL_TYPE:
              invokeCallback = true;
              break;
            case REACT_LAZY_TYPE:
              return invokeCallback = children._init, mapIntoArray(
                invokeCallback(children._payload),
                array,
                escapedPrefix,
                nameSoFar,
                callback
              );
          }
      }
    if (invokeCallback)
      return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
        return c;
      })) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(
        callback,
        escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(
          userProvidedKeyEscapeRegex,
          "$&/"
        ) + "/") + invokeCallback
      )), array.push(callback)), 1;
    invokeCallback = 0;
    var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
    if (isArrayImpl(children))
      for (var i = 0; i < children.length; i++)
        nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(
          nameSoFar,
          array,
          escapedPrefix,
          type,
          callback
        );
    else if (i = getIteratorFn(children), "function" === typeof i)
      for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done; )
        nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(
          nameSoFar,
          array,
          escapedPrefix,
          type,
          callback
        );
    else if ("object" === type) {
      if ("function" === typeof children.then)
        return mapIntoArray(
          resolveThenable(children),
          array,
          escapedPrefix,
          nameSoFar,
          callback
        );
      array = String(children);
      throw Error(
        "Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return invokeCallback;
  }
  function mapChildren(children, func, context) {
    if (null == children) return children;
    var result = [], count = 0;
    mapIntoArray(children, result, "", "", function(child) {
      return func.call(context, child, count++);
    });
    return result;
  }
  function lazyInitializer(payload) {
    if (-1 === payload._status) {
      var ctor = payload._result;
      ctor = ctor();
      ctor.then(
        function(moduleObject) {
          if (0 === payload._status || -1 === payload._status)
            payload._status = 1, payload._result = moduleObject;
        },
        function(error) {
          if (0 === payload._status || -1 === payload._status)
            payload._status = 2, payload._result = error;
        }
      );
      -1 === payload._status && (payload._status = 0, payload._result = ctor);
    }
    if (1 === payload._status) return payload._result.default;
    throw payload._result;
  }
  var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
    if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
      var event = new window.ErrorEvent("error", {
        bubbles: true,
        cancelable: true,
        message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
        error
      });
      if (!window.dispatchEvent(event)) return;
    } else if ("object" === typeof process && "function" === typeof process.emit) {
      process.emit("uncaughtException", error);
      return;
    }
    console.error(error);
  }, Children = {
    map: mapChildren,
    forEach: function(children, forEachFunc, forEachContext) {
      mapChildren(
        children,
        function() {
          forEachFunc.apply(this, arguments);
        },
        forEachContext
      );
    },
    count: function(children) {
      var n = 0;
      mapChildren(children, function() {
        n++;
      });
      return n;
    },
    toArray: function(children) {
      return mapChildren(children, function(child) {
        return child;
      }) || [];
    },
    only: function(children) {
      if (!isValidElement(children))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return children;
    }
  };
  react_production.Activity = REACT_ACTIVITY_TYPE;
  react_production.Children = Children;
  react_production.Component = Component;
  react_production.Fragment = REACT_FRAGMENT_TYPE;
  react_production.Profiler = REACT_PROFILER_TYPE;
  react_production.PureComponent = PureComponent;
  react_production.StrictMode = REACT_STRICT_MODE_TYPE;
  react_production.Suspense = REACT_SUSPENSE_TYPE;
  react_production.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
  react_production.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(size) {
      return ReactSharedInternals.H.useMemoCache(size);
    }
  };
  react_production.cache = function(fn) {
    return function() {
      return fn.apply(null, arguments);
    };
  };
  react_production.cacheSignal = function() {
    return null;
  };
  react_production.cloneElement = function(element, config, children) {
    if (null === element || void 0 === element)
      throw Error(
        "The argument must be a React element, but you passed " + element + "."
      );
    var props = assign({}, element.props), key = element.key;
    if (null != config)
      for (propName in void 0 !== config.key && (key = "" + config.key), config)
        !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
    var propName = arguments.length - 2;
    if (1 === propName) props.children = children;
    else if (1 < propName) {
      for (var childArray = Array(propName), i = 0; i < propName; i++)
        childArray[i] = arguments[i + 2];
      props.children = childArray;
    }
    return ReactElement(element.type, key, props);
  };
  react_production.createContext = function(defaultValue2) {
    defaultValue2 = {
      $$typeof: REACT_CONTEXT_TYPE,
      _currentValue: defaultValue2,
      _currentValue2: defaultValue2,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    };
    defaultValue2.Provider = defaultValue2;
    defaultValue2.Consumer = {
      $$typeof: REACT_CONSUMER_TYPE,
      _context: defaultValue2
    };
    return defaultValue2;
  };
  react_production.createElement = function(type, config, children) {
    var propName, props = {}, key = null;
    if (null != config)
      for (propName in void 0 !== config.key && (key = "" + config.key), config)
        hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
    var childrenLength = arguments.length - 2;
    if (1 === childrenLength) props.children = children;
    else if (1 < childrenLength) {
      for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++)
        childArray[i] = arguments[i + 2];
      props.children = childArray;
    }
    if (type && type.defaultProps)
      for (propName in childrenLength = type.defaultProps, childrenLength)
        void 0 === props[propName] && (props[propName] = childrenLength[propName]);
    return ReactElement(type, key, props);
  };
  react_production.createRef = function() {
    return { current: null };
  };
  react_production.forwardRef = function(render) {
    return { $$typeof: REACT_FORWARD_REF_TYPE, render };
  };
  react_production.isValidElement = isValidElement;
  react_production.lazy = function(ctor) {
    return {
      $$typeof: REACT_LAZY_TYPE,
      _payload: { _status: -1, _result: ctor },
      _init: lazyInitializer
    };
  };
  react_production.memo = function(type, compare) {
    return {
      $$typeof: REACT_MEMO_TYPE,
      type,
      compare: void 0 === compare ? null : compare
    };
  };
  react_production.startTransition = function(scope) {
    var prevTransition = ReactSharedInternals.T, currentTransition = {};
    ReactSharedInternals.T = currentTransition;
    try {
      var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
      null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
      "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop2, reportGlobalError);
    } catch (error) {
      reportGlobalError(error);
    } finally {
      null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
    }
  };
  react_production.unstable_useCacheRefresh = function() {
    return ReactSharedInternals.H.useCacheRefresh();
  };
  react_production.use = function(usable) {
    return ReactSharedInternals.H.use(usable);
  };
  react_production.useActionState = function(action, initialState, permalink) {
    return ReactSharedInternals.H.useActionState(action, initialState, permalink);
  };
  react_production.useCallback = function(callback, deps) {
    return ReactSharedInternals.H.useCallback(callback, deps);
  };
  react_production.useContext = function(Context2) {
    return ReactSharedInternals.H.useContext(Context2);
  };
  react_production.useDebugValue = function() {
  };
  react_production.useDeferredValue = function(value, initialValue) {
    return ReactSharedInternals.H.useDeferredValue(value, initialValue);
  };
  react_production.useEffect = function(create, deps) {
    return ReactSharedInternals.H.useEffect(create, deps);
  };
  react_production.useEffectEvent = function(callback) {
    return ReactSharedInternals.H.useEffectEvent(callback);
  };
  react_production.useId = function() {
    return ReactSharedInternals.H.useId();
  };
  react_production.useImperativeHandle = function(ref, create, deps) {
    return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
  };
  react_production.useInsertionEffect = function(create, deps) {
    return ReactSharedInternals.H.useInsertionEffect(create, deps);
  };
  react_production.useLayoutEffect = function(create, deps) {
    return ReactSharedInternals.H.useLayoutEffect(create, deps);
  };
  react_production.useMemo = function(create, deps) {
    return ReactSharedInternals.H.useMemo(create, deps);
  };
  react_production.useOptimistic = function(passthrough, reducer2) {
    return ReactSharedInternals.H.useOptimistic(passthrough, reducer2);
  };
  react_production.useReducer = function(reducer2, initialArg, init) {
    return ReactSharedInternals.H.useReducer(reducer2, initialArg, init);
  };
  react_production.useRef = function(initialValue) {
    return ReactSharedInternals.H.useRef(initialValue);
  };
  react_production.useState = function(initialState) {
    return ReactSharedInternals.H.useState(initialState);
  };
  react_production.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
    return ReactSharedInternals.H.useSyncExternalStore(
      subscribe,
      getSnapshot,
      getServerSnapshot
    );
  };
  react_production.useTransition = function() {
    return ReactSharedInternals.H.useTransition();
  };
  react_production.version = "19.2.7";
  return react_production;
}
var hasRequiredReact;
function requireReact() {
  if (hasRequiredReact) return react.exports;
  hasRequiredReact = 1;
  {
    react.exports = requireReact_production();
  }
  return react.exports;
}
var reactDom = { exports: {} };
var reactDom_production = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var hasRequiredReactDom_production;
function requireReactDom_production() {
  if (hasRequiredReactDom_production) return reactDom_production;
  hasRequiredReactDom_production = 1;
  var React2 = requireReact();
  function formatProdErrorMessage(code) {
    var url = "https://react.dev/errors/" + code;
    if (1 < arguments.length) {
      url += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var i = 2; i < arguments.length; i++)
        url += "&args[]=" + encodeURIComponent(arguments[i]);
    }
    return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function noop2() {
  }
  var Internals = {
    d: {
      f: noop2,
      r: function() {
        throw Error(formatProdErrorMessage(522));
      },
      D: noop2,
      C: noop2,
      L: noop2,
      m: noop2,
      X: noop2,
      S: noop2,
      M: noop2
    },
    p: 0,
    findDOMNode: null
  }, REACT_PORTAL_TYPE = Symbol.for("react.portal");
  function createPortal$1(children, containerInfo, implementation) {
    var key = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : null;
    return {
      $$typeof: REACT_PORTAL_TYPE,
      key: null == key ? null : "" + key,
      children,
      containerInfo,
      implementation
    };
  }
  var ReactSharedInternals = React2.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function getCrossOriginStringAs(as, input) {
    if ("font" === as) return "";
    if ("string" === typeof input)
      return "use-credentials" === input ? input : "";
  }
  reactDom_production.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Internals;
  reactDom_production.createPortal = function(children, container) {
    var key = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : null;
    if (!container || 1 !== container.nodeType && 9 !== container.nodeType && 11 !== container.nodeType)
      throw Error(formatProdErrorMessage(299));
    return createPortal$1(children, container, null, key);
  };
  reactDom_production.flushSync = function(fn) {
    var previousTransition = ReactSharedInternals.T, previousUpdatePriority = Internals.p;
    try {
      if (ReactSharedInternals.T = null, Internals.p = 2, fn) return fn();
    } finally {
      ReactSharedInternals.T = previousTransition, Internals.p = previousUpdatePriority, Internals.d.f();
    }
  };
  reactDom_production.preconnect = function(href, options) {
    "string" === typeof href && (options ? (options = options.crossOrigin, options = "string" === typeof options ? "use-credentials" === options ? options : "" : void 0) : options = null, Internals.d.C(href, options));
  };
  reactDom_production.prefetchDNS = function(href) {
    "string" === typeof href && Internals.d.D(href);
  };
  reactDom_production.preinit = function(href, options) {
    if ("string" === typeof href && options && "string" === typeof options.as) {
      var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin), integrity = "string" === typeof options.integrity ? options.integrity : void 0, fetchPriority = "string" === typeof options.fetchPriority ? options.fetchPriority : void 0;
      "style" === as ? Internals.d.S(
        href,
        "string" === typeof options.precedence ? options.precedence : void 0,
        {
          crossOrigin,
          integrity,
          fetchPriority
        }
      ) : "script" === as && Internals.d.X(href, {
        crossOrigin,
        integrity,
        fetchPriority,
        nonce: "string" === typeof options.nonce ? options.nonce : void 0
      });
    }
  };
  reactDom_production.preinitModule = function(href, options) {
    if ("string" === typeof href)
      if ("object" === typeof options && null !== options) {
        if (null == options.as || "script" === options.as) {
          var crossOrigin = getCrossOriginStringAs(
            options.as,
            options.crossOrigin
          );
          Internals.d.M(href, {
            crossOrigin,
            integrity: "string" === typeof options.integrity ? options.integrity : void 0,
            nonce: "string" === typeof options.nonce ? options.nonce : void 0
          });
        }
      } else null == options && Internals.d.M(href);
  };
  reactDom_production.preload = function(href, options) {
    if ("string" === typeof href && "object" === typeof options && null !== options && "string" === typeof options.as) {
      var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin);
      Internals.d.L(href, as, {
        crossOrigin,
        integrity: "string" === typeof options.integrity ? options.integrity : void 0,
        nonce: "string" === typeof options.nonce ? options.nonce : void 0,
        type: "string" === typeof options.type ? options.type : void 0,
        fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0,
        referrerPolicy: "string" === typeof options.referrerPolicy ? options.referrerPolicy : void 0,
        imageSrcSet: "string" === typeof options.imageSrcSet ? options.imageSrcSet : void 0,
        imageSizes: "string" === typeof options.imageSizes ? options.imageSizes : void 0,
        media: "string" === typeof options.media ? options.media : void 0
      });
    }
  };
  reactDom_production.preloadModule = function(href, options) {
    if ("string" === typeof href)
      if (options) {
        var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
        Internals.d.m(href, {
          as: "string" === typeof options.as && "script" !== options.as ? options.as : void 0,
          crossOrigin,
          integrity: "string" === typeof options.integrity ? options.integrity : void 0
        });
      } else Internals.d.m(href);
  };
  reactDom_production.requestFormReset = function(form) {
    Internals.d.r(form);
  };
  reactDom_production.unstable_batchedUpdates = function(fn, a) {
    return fn(a);
  };
  reactDom_production.useFormState = function(action, initialState, permalink) {
    return ReactSharedInternals.H.useFormState(action, initialState, permalink);
  };
  reactDom_production.useFormStatus = function() {
    return ReactSharedInternals.H.useHostTransitionStatus();
  };
  reactDom_production.version = "19.2.7";
  return reactDom_production;
}
var hasRequiredReactDom;
function requireReactDom() {
  if (hasRequiredReactDom) return reactDom.exports;
  hasRequiredReactDom = 1;
  function checkDCE() {
    if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") {
      return;
    }
    try {
      __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
    } catch (err) {
      console.error(err);
    }
  }
  {
    checkDCE();
    reactDom.exports = requireReactDom_production();
  }
  return reactDom.exports;
}
/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var hasRequiredReactDomClient_production;
function requireReactDomClient_production() {
  if (hasRequiredReactDomClient_production) return reactDomClient_production;
  hasRequiredReactDomClient_production = 1;
  var Scheduler = requireScheduler(), React2 = requireReact(), ReactDOM2 = requireReactDom();
  function formatProdErrorMessage(code) {
    var url = "https://react.dev/errors/" + code;
    if (1 < arguments.length) {
      url += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var i = 2; i < arguments.length; i++)
        url += "&args[]=" + encodeURIComponent(arguments[i]);
    }
    return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function isValidContainer(node) {
    return !(!node || 1 !== node.nodeType && 9 !== node.nodeType && 11 !== node.nodeType);
  }
  function getNearestMountedFiber(fiber) {
    var node = fiber, nearestMounted = fiber;
    if (fiber.alternate) for (; node.return; ) node = node.return;
    else {
      fiber = node;
      do
        node = fiber, 0 !== (node.flags & 4098) && (nearestMounted = node.return), fiber = node.return;
      while (fiber);
    }
    return 3 === node.tag ? nearestMounted : null;
  }
  function getSuspenseInstanceFromFiber(fiber) {
    if (13 === fiber.tag) {
      var suspenseState = fiber.memoizedState;
      null === suspenseState && (fiber = fiber.alternate, null !== fiber && (suspenseState = fiber.memoizedState));
      if (null !== suspenseState) return suspenseState.dehydrated;
    }
    return null;
  }
  function getActivityInstanceFromFiber(fiber) {
    if (31 === fiber.tag) {
      var activityState = fiber.memoizedState;
      null === activityState && (fiber = fiber.alternate, null !== fiber && (activityState = fiber.memoizedState));
      if (null !== activityState) return activityState.dehydrated;
    }
    return null;
  }
  function assertIsMounted(fiber) {
    if (getNearestMountedFiber(fiber) !== fiber)
      throw Error(formatProdErrorMessage(188));
  }
  function findCurrentFiberUsingSlowPath(fiber) {
    var alternate = fiber.alternate;
    if (!alternate) {
      alternate = getNearestMountedFiber(fiber);
      if (null === alternate) throw Error(formatProdErrorMessage(188));
      return alternate !== fiber ? null : fiber;
    }
    for (var a = fiber, b = alternate; ; ) {
      var parentA = a.return;
      if (null === parentA) break;
      var parentB = parentA.alternate;
      if (null === parentB) {
        b = parentA.return;
        if (null !== b) {
          a = b;
          continue;
        }
        break;
      }
      if (parentA.child === parentB.child) {
        for (parentB = parentA.child; parentB; ) {
          if (parentB === a) return assertIsMounted(parentA), fiber;
          if (parentB === b) return assertIsMounted(parentA), alternate;
          parentB = parentB.sibling;
        }
        throw Error(formatProdErrorMessage(188));
      }
      if (a.return !== b.return) a = parentA, b = parentB;
      else {
        for (var didFindChild = false, child$0 = parentA.child; child$0; ) {
          if (child$0 === a) {
            didFindChild = true;
            a = parentA;
            b = parentB;
            break;
          }
          if (child$0 === b) {
            didFindChild = true;
            b = parentA;
            a = parentB;
            break;
          }
          child$0 = child$0.sibling;
        }
        if (!didFindChild) {
          for (child$0 = parentB.child; child$0; ) {
            if (child$0 === a) {
              didFindChild = true;
              a = parentB;
              b = parentA;
              break;
            }
            if (child$0 === b) {
              didFindChild = true;
              b = parentB;
              a = parentA;
              break;
            }
            child$0 = child$0.sibling;
          }
          if (!didFindChild) throw Error(formatProdErrorMessage(189));
        }
      }
      if (a.alternate !== b) throw Error(formatProdErrorMessage(190));
    }
    if (3 !== a.tag) throw Error(formatProdErrorMessage(188));
    return a.stateNode.current === a ? fiber : alternate;
  }
  function findCurrentHostFiberImpl(node) {
    var tag = node.tag;
    if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return node;
    for (node = node.child; null !== node; ) {
      tag = findCurrentHostFiberImpl(node);
      if (null !== tag) return tag;
      node = node.sibling;
    }
    return null;
  }
  var assign = Object.assign, REACT_LEGACY_ELEMENT_TYPE = Symbol.for("react.element"), REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy");
  var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
  var REACT_MEMO_CACHE_SENTINEL = Symbol.for("react.memo_cache_sentinel");
  var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
  function getIteratorFn(maybeIterable) {
    if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
    maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
    return "function" === typeof maybeIterable ? maybeIterable : null;
  }
  var REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference");
  function getComponentNameFromType(type) {
    if (null == type) return null;
    if ("function" === typeof type)
      return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
    if ("string" === typeof type) return type;
    switch (type) {
      case REACT_FRAGMENT_TYPE:
        return "Fragment";
      case REACT_PROFILER_TYPE:
        return "Profiler";
      case REACT_STRICT_MODE_TYPE:
        return "StrictMode";
      case REACT_SUSPENSE_TYPE:
        return "Suspense";
      case REACT_SUSPENSE_LIST_TYPE:
        return "SuspenseList";
      case REACT_ACTIVITY_TYPE:
        return "Activity";
    }
    if ("object" === typeof type)
      switch (type.$$typeof) {
        case REACT_PORTAL_TYPE:
          return "Portal";
        case REACT_CONTEXT_TYPE:
          return type.displayName || "Context";
        case REACT_CONSUMER_TYPE:
          return (type._context.displayName || "Context") + ".Consumer";
        case REACT_FORWARD_REF_TYPE:
          var innerType = type.render;
          type = type.displayName;
          type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
          return type;
        case REACT_MEMO_TYPE:
          return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
        case REACT_LAZY_TYPE:
          innerType = type._payload;
          type = type._init;
          try {
            return getComponentNameFromType(type(innerType));
          } catch (x) {
          }
      }
    return null;
  }
  var isArrayImpl = Array.isArray, ReactSharedInternals = React2.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, ReactDOMSharedInternals = ReactDOM2.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, sharedNotPendingObject = {
    pending: false,
    data: null,
    method: null,
    action: null
  }, valueStack = [], index = -1;
  function createCursor(defaultValue2) {
    return { current: defaultValue2 };
  }
  function pop(cursor) {
    0 > index || (cursor.current = valueStack[index], valueStack[index] = null, index--);
  }
  function push(cursor, value) {
    index++;
    valueStack[index] = cursor.current;
    cursor.current = value;
  }
  var contextStackCursor = createCursor(null), contextFiberStackCursor = createCursor(null), rootInstanceStackCursor = createCursor(null), hostTransitionProviderCursor = createCursor(null);
  function pushHostContainer(fiber, nextRootInstance) {
    push(rootInstanceStackCursor, nextRootInstance);
    push(contextFiberStackCursor, fiber);
    push(contextStackCursor, null);
    switch (nextRootInstance.nodeType) {
      case 9:
      case 11:
        fiber = (fiber = nextRootInstance.documentElement) ? (fiber = fiber.namespaceURI) ? getOwnHostContext(fiber) : 0 : 0;
        break;
      default:
        if (fiber = nextRootInstance.tagName, nextRootInstance = nextRootInstance.namespaceURI)
          nextRootInstance = getOwnHostContext(nextRootInstance), fiber = getChildHostContextProd(nextRootInstance, fiber);
        else
          switch (fiber) {
            case "svg":
              fiber = 1;
              break;
            case "math":
              fiber = 2;
              break;
            default:
              fiber = 0;
          }
    }
    pop(contextStackCursor);
    push(contextStackCursor, fiber);
  }
  function popHostContainer() {
    pop(contextStackCursor);
    pop(contextFiberStackCursor);
    pop(rootInstanceStackCursor);
  }
  function pushHostContext(fiber) {
    null !== fiber.memoizedState && push(hostTransitionProviderCursor, fiber);
    var context = contextStackCursor.current;
    var JSCompiler_inline_result = getChildHostContextProd(context, fiber.type);
    context !== JSCompiler_inline_result && (push(contextFiberStackCursor, fiber), push(contextStackCursor, JSCompiler_inline_result));
  }
  function popHostContext(fiber) {
    contextFiberStackCursor.current === fiber && (pop(contextStackCursor), pop(contextFiberStackCursor));
    hostTransitionProviderCursor.current === fiber && (pop(hostTransitionProviderCursor), HostTransitionContext._currentValue = sharedNotPendingObject);
  }
  var prefix, suffix;
  function describeBuiltInComponentFrame(name) {
    if (void 0 === prefix)
      try {
        throw Error();
      } catch (x) {
        var match = x.stack.trim().match(/\n( *(at )?)/);
        prefix = match && match[1] || "";
        suffix = -1 < x.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < x.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return "\n" + prefix + name + suffix;
  }
  var reentry = false;
  function describeNativeComponentFrame(fn, construct) {
    if (!fn || reentry) return "";
    reentry = true;
    var previousPrepareStackTrace = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var RunInRootFrame = {
        DetermineComponentFrameRoot: function() {
          try {
            if (construct) {
              var Fake = function() {
                throw Error();
              };
              Object.defineProperty(Fake.prototype, "props", {
                set: function() {
                  throw Error();
                }
              });
              if ("object" === typeof Reflect && Reflect.construct) {
                try {
                  Reflect.construct(Fake, []);
                } catch (x) {
                  var control = x;
                }
                Reflect.construct(fn, [], Fake);
              } else {
                try {
                  Fake.call();
                } catch (x$1) {
                  control = x$1;
                }
                fn.call(Fake.prototype);
              }
            } else {
              try {
                throw Error();
              } catch (x$2) {
                control = x$2;
              }
              (Fake = fn()) && "function" === typeof Fake.catch && Fake.catch(function() {
              });
            }
          } catch (sample) {
            if (sample && control && "string" === typeof sample.stack)
              return [sample.stack, control.stack];
          }
          return [null, null];
        }
      };
      RunInRootFrame.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var namePropDescriptor = Object.getOwnPropertyDescriptor(
        RunInRootFrame.DetermineComponentFrameRoot,
        "name"
      );
      namePropDescriptor && namePropDescriptor.configurable && Object.defineProperty(
        RunInRootFrame.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(), sampleStack = _RunInRootFrame$Deter[0], controlStack = _RunInRootFrame$Deter[1];
      if (sampleStack && controlStack) {
        var sampleLines = sampleStack.split("\n"), controlLines = controlStack.split("\n");
        for (namePropDescriptor = RunInRootFrame = 0; RunInRootFrame < sampleLines.length && !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot"); )
          RunInRootFrame++;
        for (; namePropDescriptor < controlLines.length && !controlLines[namePropDescriptor].includes(
          "DetermineComponentFrameRoot"
        ); )
          namePropDescriptor++;
        if (RunInRootFrame === sampleLines.length || namePropDescriptor === controlLines.length)
          for (RunInRootFrame = sampleLines.length - 1, namePropDescriptor = controlLines.length - 1; 1 <= RunInRootFrame && 0 <= namePropDescriptor && sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]; )
            namePropDescriptor--;
        for (; 1 <= RunInRootFrame && 0 <= namePropDescriptor; RunInRootFrame--, namePropDescriptor--)
          if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
            if (1 !== RunInRootFrame || 1 !== namePropDescriptor) {
              do
                if (RunInRootFrame--, namePropDescriptor--, 0 > namePropDescriptor || sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
                  var frame = "\n" + sampleLines[RunInRootFrame].replace(" at new ", " at ");
                  fn.displayName && frame.includes("<anonymous>") && (frame = frame.replace("<anonymous>", fn.displayName));
                  return frame;
                }
              while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
            }
            break;
          }
      }
    } finally {
      reentry = false, Error.prepareStackTrace = previousPrepareStackTrace;
    }
    return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "") ? describeBuiltInComponentFrame(previousPrepareStackTrace) : "";
  }
  function describeFiber(fiber, childFiber) {
    switch (fiber.tag) {
      case 26:
      case 27:
      case 5:
        return describeBuiltInComponentFrame(fiber.type);
      case 16:
        return describeBuiltInComponentFrame("Lazy");
      case 13:
        return fiber.child !== childFiber && null !== childFiber ? describeBuiltInComponentFrame("Suspense Fallback") : describeBuiltInComponentFrame("Suspense");
      case 19:
        return describeBuiltInComponentFrame("SuspenseList");
      case 0:
      case 15:
        return describeNativeComponentFrame(fiber.type, false);
      case 11:
        return describeNativeComponentFrame(fiber.type.render, false);
      case 1:
        return describeNativeComponentFrame(fiber.type, true);
      case 31:
        return describeBuiltInComponentFrame("Activity");
      default:
        return "";
    }
  }
  function getStackByFiberInDevAndProd(workInProgress2) {
    try {
      var info = "", previous = null;
      do
        info += describeFiber(workInProgress2, previous), previous = workInProgress2, workInProgress2 = workInProgress2.return;
      while (workInProgress2);
      return info;
    } catch (x) {
      return "\nError generating stack: " + x.message + "\n" + x.stack;
    }
  }
  var hasOwnProperty = Object.prototype.hasOwnProperty, scheduleCallback$3 = Scheduler.unstable_scheduleCallback, cancelCallback$1 = Scheduler.unstable_cancelCallback, shouldYield = Scheduler.unstable_shouldYield, requestPaint = Scheduler.unstable_requestPaint, now = Scheduler.unstable_now, getCurrentPriorityLevel = Scheduler.unstable_getCurrentPriorityLevel, ImmediatePriority = Scheduler.unstable_ImmediatePriority, UserBlockingPriority = Scheduler.unstable_UserBlockingPriority, NormalPriority$1 = Scheduler.unstable_NormalPriority, LowPriority = Scheduler.unstable_LowPriority, IdlePriority = Scheduler.unstable_IdlePriority, log$1 = Scheduler.log, unstable_setDisableYieldValue = Scheduler.unstable_setDisableYieldValue, rendererID = null, injectedHook = null;
  function setIsStrictModeForDevtools(newIsStrictMode) {
    "function" === typeof log$1 && unstable_setDisableYieldValue(newIsStrictMode);
    if (injectedHook && "function" === typeof injectedHook.setStrictMode)
      try {
        injectedHook.setStrictMode(rendererID, newIsStrictMode);
      } catch (err) {
      }
  }
  var clz32 = Math.clz32 ? Math.clz32 : clz32Fallback, log = Math.log, LN2 = Math.LN2;
  function clz32Fallback(x) {
    x >>>= 0;
    return 0 === x ? 32 : 31 - (log(x) / LN2 | 0) | 0;
  }
  var nextTransitionUpdateLane = 256, nextTransitionDeferredLane = 262144, nextRetryLane = 4194304;
  function getHighestPriorityLanes(lanes) {
    var pendingSyncLanes = lanes & 42;
    if (0 !== pendingSyncLanes) return pendingSyncLanes;
    switch (lanes & -lanes) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
        return 64;
      case 128:
        return 128;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
        return lanes & 261888;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return lanes & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return lanes & 62914560;
      case 67108864:
        return 67108864;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 0;
      default:
        return lanes;
    }
  }
  function getNextLanes(root2, wipLanes, rootHasPendingCommit) {
    var pendingLanes = root2.pendingLanes;
    if (0 === pendingLanes) return 0;
    var nextLanes = 0, suspendedLanes = root2.suspendedLanes, pingedLanes = root2.pingedLanes;
    root2 = root2.warmLanes;
    var nonIdlePendingLanes = pendingLanes & 134217727;
    0 !== nonIdlePendingLanes ? (pendingLanes = nonIdlePendingLanes & ~suspendedLanes, 0 !== pendingLanes ? nextLanes = getHighestPriorityLanes(pendingLanes) : (pingedLanes &= nonIdlePendingLanes, 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = nonIdlePendingLanes & ~root2, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))))) : (nonIdlePendingLanes = pendingLanes & ~suspendedLanes, 0 !== nonIdlePendingLanes ? nextLanes = getHighestPriorityLanes(nonIdlePendingLanes) : 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = pendingLanes & ~root2, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))));
    return 0 === nextLanes ? 0 : 0 !== wipLanes && wipLanes !== nextLanes && 0 === (wipLanes & suspendedLanes) && (suspendedLanes = nextLanes & -nextLanes, rootHasPendingCommit = wipLanes & -wipLanes, suspendedLanes >= rootHasPendingCommit || 32 === suspendedLanes && 0 !== (rootHasPendingCommit & 4194048)) ? wipLanes : nextLanes;
  }
  function checkIfRootIsPrerendering(root2, renderLanes2) {
    return 0 === (root2.pendingLanes & ~(root2.suspendedLanes & ~root2.pingedLanes) & renderLanes2);
  }
  function computeExpirationTime(lane, currentTime) {
    switch (lane) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return currentTime + 250;
      case 16:
      case 32:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return currentTime + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return -1;
      case 67108864:
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function claimNextRetryLane() {
    var lane = nextRetryLane;
    nextRetryLane <<= 1;
    0 === (nextRetryLane & 62914560) && (nextRetryLane = 4194304);
    return lane;
  }
  function createLaneMap(initial) {
    for (var laneMap = [], i = 0; 31 > i; i++) laneMap.push(initial);
    return laneMap;
  }
  function markRootUpdated$1(root2, updateLane) {
    root2.pendingLanes |= updateLane;
    268435456 !== updateLane && (root2.suspendedLanes = 0, root2.pingedLanes = 0, root2.warmLanes = 0);
  }
  function markRootFinished(root2, finishedLanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes) {
    var previouslyPendingLanes = root2.pendingLanes;
    root2.pendingLanes = remainingLanes;
    root2.suspendedLanes = 0;
    root2.pingedLanes = 0;
    root2.warmLanes = 0;
    root2.expiredLanes &= remainingLanes;
    root2.entangledLanes &= remainingLanes;
    root2.errorRecoveryDisabledLanes &= remainingLanes;
    root2.shellSuspendCounter = 0;
    var entanglements = root2.entanglements, expirationTimes = root2.expirationTimes, hiddenUpdates = root2.hiddenUpdates;
    for (remainingLanes = previouslyPendingLanes & ~remainingLanes; 0 < remainingLanes; ) {
      var index$7 = 31 - clz32(remainingLanes), lane = 1 << index$7;
      entanglements[index$7] = 0;
      expirationTimes[index$7] = -1;
      var hiddenUpdatesForLane = hiddenUpdates[index$7];
      if (null !== hiddenUpdatesForLane)
        for (hiddenUpdates[index$7] = null, index$7 = 0; index$7 < hiddenUpdatesForLane.length; index$7++) {
          var update = hiddenUpdatesForLane[index$7];
          null !== update && (update.lane &= -536870913);
        }
      remainingLanes &= ~lane;
    }
    0 !== spawnedLane && markSpawnedDeferredLane(root2, spawnedLane, 0);
    0 !== suspendedRetryLanes && 0 === updatedLanes && 0 !== root2.tag && (root2.suspendedLanes |= suspendedRetryLanes & ~(previouslyPendingLanes & ~finishedLanes));
  }
  function markSpawnedDeferredLane(root2, spawnedLane, entangledLanes) {
    root2.pendingLanes |= spawnedLane;
    root2.suspendedLanes &= ~spawnedLane;
    var spawnedLaneIndex = 31 - clz32(spawnedLane);
    root2.entangledLanes |= spawnedLane;
    root2.entanglements[spawnedLaneIndex] = root2.entanglements[spawnedLaneIndex] | 1073741824 | entangledLanes & 261930;
  }
  function markRootEntangled(root2, entangledLanes) {
    var rootEntangledLanes = root2.entangledLanes |= entangledLanes;
    for (root2 = root2.entanglements; rootEntangledLanes; ) {
      var index$8 = 31 - clz32(rootEntangledLanes), lane = 1 << index$8;
      lane & entangledLanes | root2[index$8] & entangledLanes && (root2[index$8] |= entangledLanes);
      rootEntangledLanes &= ~lane;
    }
  }
  function getBumpedLaneForHydration(root2, renderLanes2) {
    var renderLane = renderLanes2 & -renderLanes2;
    renderLane = 0 !== (renderLane & 42) ? 1 : getBumpedLaneForHydrationByLane(renderLane);
    return 0 !== (renderLane & (root2.suspendedLanes | renderLanes2)) ? 0 : renderLane;
  }
  function getBumpedLaneForHydrationByLane(lane) {
    switch (lane) {
      case 2:
        lane = 1;
        break;
      case 8:
        lane = 4;
        break;
      case 32:
        lane = 16;
        break;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        lane = 128;
        break;
      case 268435456:
        lane = 134217728;
        break;
      default:
        lane = 0;
    }
    return lane;
  }
  function lanesToEventPriority(lanes) {
    lanes &= -lanes;
    return 2 < lanes ? 8 < lanes ? 0 !== (lanes & 134217727) ? 32 : 268435456 : 8 : 2;
  }
  function resolveUpdatePriority() {
    var updatePriority = ReactDOMSharedInternals.p;
    if (0 !== updatePriority) return updatePriority;
    updatePriority = window.event;
    return void 0 === updatePriority ? 32 : getEventPriority(updatePriority.type);
  }
  function runWithPriority(priority, fn) {
    var previousPriority = ReactDOMSharedInternals.p;
    try {
      return ReactDOMSharedInternals.p = priority, fn();
    } finally {
      ReactDOMSharedInternals.p = previousPriority;
    }
  }
  var randomKey = Math.random().toString(36).slice(2), internalInstanceKey = "__reactFiber$" + randomKey, internalPropsKey = "__reactProps$" + randomKey, internalContainerInstanceKey = "__reactContainer$" + randomKey, internalEventHandlersKey = "__reactEvents$" + randomKey, internalEventHandlerListenersKey = "__reactListeners$" + randomKey, internalEventHandlesSetKey = "__reactHandles$" + randomKey, internalRootNodeResourcesKey = "__reactResources$" + randomKey, internalHoistableMarker = "__reactMarker$" + randomKey;
  function detachDeletedInstance(node) {
    delete node[internalInstanceKey];
    delete node[internalPropsKey];
    delete node[internalEventHandlersKey];
    delete node[internalEventHandlerListenersKey];
    delete node[internalEventHandlesSetKey];
  }
  function getClosestInstanceFromNode(targetNode) {
    var targetInst = targetNode[internalInstanceKey];
    if (targetInst) return targetInst;
    for (var parentNode = targetNode.parentNode; parentNode; ) {
      if (targetInst = parentNode[internalContainerInstanceKey] || parentNode[internalInstanceKey]) {
        parentNode = targetInst.alternate;
        if (null !== targetInst.child || null !== parentNode && null !== parentNode.child)
          for (targetNode = getParentHydrationBoundary(targetNode); null !== targetNode; ) {
            if (parentNode = targetNode[internalInstanceKey]) return parentNode;
            targetNode = getParentHydrationBoundary(targetNode);
          }
        return targetInst;
      }
      targetNode = parentNode;
      parentNode = targetNode.parentNode;
    }
    return null;
  }
  function getInstanceFromNode(node) {
    if (node = node[internalInstanceKey] || node[internalContainerInstanceKey]) {
      var tag = node.tag;
      if (5 === tag || 6 === tag || 13 === tag || 31 === tag || 26 === tag || 27 === tag || 3 === tag)
        return node;
    }
    return null;
  }
  function getNodeFromInstance(inst) {
    var tag = inst.tag;
    if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return inst.stateNode;
    throw Error(formatProdErrorMessage(33));
  }
  function getResourcesFromRoot(root2) {
    var resources = root2[internalRootNodeResourcesKey];
    resources || (resources = root2[internalRootNodeResourcesKey] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() });
    return resources;
  }
  function markNodeAsHoistable(node) {
    node[internalHoistableMarker] = true;
  }
  var allNativeEvents = /* @__PURE__ */ new Set(), registrationNameDependencies = {};
  function registerTwoPhaseEvent(registrationName, dependencies) {
    registerDirectEvent(registrationName, dependencies);
    registerDirectEvent(registrationName + "Capture", dependencies);
  }
  function registerDirectEvent(registrationName, dependencies) {
    registrationNameDependencies[registrationName] = dependencies;
    for (registrationName = 0; registrationName < dependencies.length; registrationName++)
      allNativeEvents.add(dependencies[registrationName]);
  }
  var VALID_ATTRIBUTE_NAME_REGEX = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), illegalAttributeNameCache = {}, validatedAttributeNameCache = {};
  function isAttributeNameSafe(attributeName) {
    if (hasOwnProperty.call(validatedAttributeNameCache, attributeName))
      return true;
    if (hasOwnProperty.call(illegalAttributeNameCache, attributeName)) return false;
    if (VALID_ATTRIBUTE_NAME_REGEX.test(attributeName))
      return validatedAttributeNameCache[attributeName] = true;
    illegalAttributeNameCache[attributeName] = true;
    return false;
  }
  function setValueForAttribute(node, name, value) {
    if (isAttributeNameSafe(name))
      if (null === value) node.removeAttribute(name);
      else {
        switch (typeof value) {
          case "undefined":
          case "function":
          case "symbol":
            node.removeAttribute(name);
            return;
          case "boolean":
            var prefix$10 = name.toLowerCase().slice(0, 5);
            if ("data-" !== prefix$10 && "aria-" !== prefix$10) {
              node.removeAttribute(name);
              return;
            }
        }
        node.setAttribute(name, "" + value);
      }
  }
  function setValueForKnownAttribute(node, name, value) {
    if (null === value) node.removeAttribute(name);
    else {
      switch (typeof value) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          node.removeAttribute(name);
          return;
      }
      node.setAttribute(name, "" + value);
    }
  }
  function setValueForNamespacedAttribute(node, namespace, name, value) {
    if (null === value) node.removeAttribute(name);
    else {
      switch (typeof value) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          node.removeAttribute(name);
          return;
      }
      node.setAttributeNS(namespace, name, "" + value);
    }
  }
  function getToStringValue(value) {
    switch (typeof value) {
      case "bigint":
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return value;
      case "object":
        return value;
      default:
        return "";
    }
  }
  function isCheckable(elem) {
    var type = elem.type;
    return (elem = elem.nodeName) && "input" === elem.toLowerCase() && ("checkbox" === type || "radio" === type);
  }
  function trackValueOnNode(node, valueField, currentValue) {
    var descriptor = Object.getOwnPropertyDescriptor(
      node.constructor.prototype,
      valueField
    );
    if (!node.hasOwnProperty(valueField) && "undefined" !== typeof descriptor && "function" === typeof descriptor.get && "function" === typeof descriptor.set) {
      var get = descriptor.get, set = descriptor.set;
      Object.defineProperty(node, valueField, {
        configurable: true,
        get: function() {
          return get.call(this);
        },
        set: function(value) {
          currentValue = "" + value;
          set.call(this, value);
        }
      });
      Object.defineProperty(node, valueField, {
        enumerable: descriptor.enumerable
      });
      return {
        getValue: function() {
          return currentValue;
        },
        setValue: function(value) {
          currentValue = "" + value;
        },
        stopTracking: function() {
          node._valueTracker = null;
          delete node[valueField];
        }
      };
    }
  }
  function track(node) {
    if (!node._valueTracker) {
      var valueField = isCheckable(node) ? "checked" : "value";
      node._valueTracker = trackValueOnNode(
        node,
        valueField,
        "" + node[valueField]
      );
    }
  }
  function updateValueIfChanged(node) {
    if (!node) return false;
    var tracker = node._valueTracker;
    if (!tracker) return true;
    var lastValue = tracker.getValue();
    var value = "";
    node && (value = isCheckable(node) ? node.checked ? "true" : "false" : node.value);
    node = value;
    return node !== lastValue ? (tracker.setValue(node), true) : false;
  }
  function getActiveElement(doc) {
    doc = doc || ("undefined" !== typeof document ? document : void 0);
    if ("undefined" === typeof doc) return null;
    try {
      return doc.activeElement || doc.body;
    } catch (e) {
      return doc.body;
    }
  }
  var escapeSelectorAttributeValueInsideDoubleQuotesRegex = /[\n"\\]/g;
  function escapeSelectorAttributeValueInsideDoubleQuotes(value) {
    return value.replace(
      escapeSelectorAttributeValueInsideDoubleQuotesRegex,
      function(ch) {
        return "\\" + ch.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function updateInput(element, value, defaultValue2, lastDefaultValue, checked, defaultChecked, type, name) {
    element.name = "";
    null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type ? element.type = type : element.removeAttribute("type");
    if (null != value)
      if ("number" === type) {
        if (0 === value && "" === element.value || element.value != value)
          element.value = "" + getToStringValue(value);
      } else
        element.value !== "" + getToStringValue(value) && (element.value = "" + getToStringValue(value));
    else
      "submit" !== type && "reset" !== type || element.removeAttribute("value");
    null != value ? setDefaultValue(element, type, getToStringValue(value)) : null != defaultValue2 ? setDefaultValue(element, type, getToStringValue(defaultValue2)) : null != lastDefaultValue && element.removeAttribute("value");
    null == checked && null != defaultChecked && (element.defaultChecked = !!defaultChecked);
    null != checked && (element.checked = checked && "function" !== typeof checked && "symbol" !== typeof checked);
    null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name ? element.name = "" + getToStringValue(name) : element.removeAttribute("name");
  }
  function initInput(element, value, defaultValue2, checked, defaultChecked, type, name, isHydrating2) {
    null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type && (element.type = type);
    if (null != value || null != defaultValue2) {
      if (!("submit" !== type && "reset" !== type || void 0 !== value && null !== value)) {
        track(element);
        return;
      }
      defaultValue2 = null != defaultValue2 ? "" + getToStringValue(defaultValue2) : "";
      value = null != value ? "" + getToStringValue(value) : defaultValue2;
      isHydrating2 || value === element.value || (element.value = value);
      element.defaultValue = value;
    }
    checked = null != checked ? checked : defaultChecked;
    checked = "function" !== typeof checked && "symbol" !== typeof checked && !!checked;
    element.checked = isHydrating2 ? element.checked : !!checked;
    element.defaultChecked = !!checked;
    null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name && (element.name = name);
    track(element);
  }
  function setDefaultValue(node, type, value) {
    "number" === type && getActiveElement(node.ownerDocument) === node || node.defaultValue === "" + value || (node.defaultValue = "" + value);
  }
  function updateOptions(node, multiple, propValue, setDefaultSelected) {
    node = node.options;
    if (multiple) {
      multiple = {};
      for (var i = 0; i < propValue.length; i++)
        multiple["$" + propValue[i]] = true;
      for (propValue = 0; propValue < node.length; propValue++)
        i = multiple.hasOwnProperty("$" + node[propValue].value), node[propValue].selected !== i && (node[propValue].selected = i), i && setDefaultSelected && (node[propValue].defaultSelected = true);
    } else {
      propValue = "" + getToStringValue(propValue);
      multiple = null;
      for (i = 0; i < node.length; i++) {
        if (node[i].value === propValue) {
          node[i].selected = true;
          setDefaultSelected && (node[i].defaultSelected = true);
          return;
        }
        null !== multiple || node[i].disabled || (multiple = node[i]);
      }
      null !== multiple && (multiple.selected = true);
    }
  }
  function updateTextarea(element, value, defaultValue2) {
    if (null != value && (value = "" + getToStringValue(value), value !== element.value && (element.value = value), null == defaultValue2)) {
      element.defaultValue !== value && (element.defaultValue = value);
      return;
    }
    element.defaultValue = null != defaultValue2 ? "" + getToStringValue(defaultValue2) : "";
  }
  function initTextarea(element, value, defaultValue2, children) {
    if (null == value) {
      if (null != children) {
        if (null != defaultValue2) throw Error(formatProdErrorMessage(92));
        if (isArrayImpl(children)) {
          if (1 < children.length) throw Error(formatProdErrorMessage(93));
          children = children[0];
        }
        defaultValue2 = children;
      }
      null == defaultValue2 && (defaultValue2 = "");
      value = defaultValue2;
    }
    defaultValue2 = getToStringValue(value);
    element.defaultValue = defaultValue2;
    children = element.textContent;
    children === defaultValue2 && "" !== children && null !== children && (element.value = children);
    track(element);
  }
  function setTextContent(node, text) {
    if (text) {
      var firstChild = node.firstChild;
      if (firstChild && firstChild === node.lastChild && 3 === firstChild.nodeType) {
        firstChild.nodeValue = text;
        return;
      }
    }
    node.textContent = text;
  }
  var unitlessNumbers = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function setValueForStyle(style2, styleName, value) {
    var isCustomProperty = 0 === styleName.indexOf("--");
    null == value || "boolean" === typeof value || "" === value ? isCustomProperty ? style2.setProperty(styleName, "") : "float" === styleName ? style2.cssFloat = "" : style2[styleName] = "" : isCustomProperty ? style2.setProperty(styleName, value) : "number" !== typeof value || 0 === value || unitlessNumbers.has(styleName) ? "float" === styleName ? style2.cssFloat = value : style2[styleName] = ("" + value).trim() : style2[styleName] = value + "px";
  }
  function setValueForStyles(node, styles, prevStyles) {
    if (null != styles && "object" !== typeof styles)
      throw Error(formatProdErrorMessage(62));
    node = node.style;
    if (null != prevStyles) {
      for (var styleName in prevStyles)
        !prevStyles.hasOwnProperty(styleName) || null != styles && styles.hasOwnProperty(styleName) || (0 === styleName.indexOf("--") ? node.setProperty(styleName, "") : "float" === styleName ? node.cssFloat = "" : node[styleName] = "");
      for (var styleName$16 in styles)
        styleName = styles[styleName$16], styles.hasOwnProperty(styleName$16) && prevStyles[styleName$16] !== styleName && setValueForStyle(node, styleName$16, styleName);
    } else
      for (var styleName$17 in styles)
        styles.hasOwnProperty(styleName$17) && setValueForStyle(node, styleName$17, styles[styleName$17]);
  }
  function isCustomElement(tagName) {
    if (-1 === tagName.indexOf("-")) return false;
    switch (tagName) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return false;
      default:
        return true;
    }
  }
  var aliases = /* @__PURE__ */ new Map([
    ["acceptCharset", "accept-charset"],
    ["htmlFor", "for"],
    ["httpEquiv", "http-equiv"],
    ["crossOrigin", "crossorigin"],
    ["accentHeight", "accent-height"],
    ["alignmentBaseline", "alignment-baseline"],
    ["arabicForm", "arabic-form"],
    ["baselineShift", "baseline-shift"],
    ["capHeight", "cap-height"],
    ["clipPath", "clip-path"],
    ["clipRule", "clip-rule"],
    ["colorInterpolation", "color-interpolation"],
    ["colorInterpolationFilters", "color-interpolation-filters"],
    ["colorProfile", "color-profile"],
    ["colorRendering", "color-rendering"],
    ["dominantBaseline", "dominant-baseline"],
    ["enableBackground", "enable-background"],
    ["fillOpacity", "fill-opacity"],
    ["fillRule", "fill-rule"],
    ["floodColor", "flood-color"],
    ["floodOpacity", "flood-opacity"],
    ["fontFamily", "font-family"],
    ["fontSize", "font-size"],
    ["fontSizeAdjust", "font-size-adjust"],
    ["fontStretch", "font-stretch"],
    ["fontStyle", "font-style"],
    ["fontVariant", "font-variant"],
    ["fontWeight", "font-weight"],
    ["glyphName", "glyph-name"],
    ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
    ["glyphOrientationVertical", "glyph-orientation-vertical"],
    ["horizAdvX", "horiz-adv-x"],
    ["horizOriginX", "horiz-origin-x"],
    ["imageRendering", "image-rendering"],
    ["letterSpacing", "letter-spacing"],
    ["lightingColor", "lighting-color"],
    ["markerEnd", "marker-end"],
    ["markerMid", "marker-mid"],
    ["markerStart", "marker-start"],
    ["overlinePosition", "overline-position"],
    ["overlineThickness", "overline-thickness"],
    ["paintOrder", "paint-order"],
    ["panose-1", "panose-1"],
    ["pointerEvents", "pointer-events"],
    ["renderingIntent", "rendering-intent"],
    ["shapeRendering", "shape-rendering"],
    ["stopColor", "stop-color"],
    ["stopOpacity", "stop-opacity"],
    ["strikethroughPosition", "strikethrough-position"],
    ["strikethroughThickness", "strikethrough-thickness"],
    ["strokeDasharray", "stroke-dasharray"],
    ["strokeDashoffset", "stroke-dashoffset"],
    ["strokeLinecap", "stroke-linecap"],
    ["strokeLinejoin", "stroke-linejoin"],
    ["strokeMiterlimit", "stroke-miterlimit"],
    ["strokeOpacity", "stroke-opacity"],
    ["strokeWidth", "stroke-width"],
    ["textAnchor", "text-anchor"],
    ["textDecoration", "text-decoration"],
    ["textRendering", "text-rendering"],
    ["transformOrigin", "transform-origin"],
    ["underlinePosition", "underline-position"],
    ["underlineThickness", "underline-thickness"],
    ["unicodeBidi", "unicode-bidi"],
    ["unicodeRange", "unicode-range"],
    ["unitsPerEm", "units-per-em"],
    ["vAlphabetic", "v-alphabetic"],
    ["vHanging", "v-hanging"],
    ["vIdeographic", "v-ideographic"],
    ["vMathematical", "v-mathematical"],
    ["vectorEffect", "vector-effect"],
    ["vertAdvY", "vert-adv-y"],
    ["vertOriginX", "vert-origin-x"],
    ["vertOriginY", "vert-origin-y"],
    ["wordSpacing", "word-spacing"],
    ["writingMode", "writing-mode"],
    ["xmlnsXlink", "xmlns:xlink"],
    ["xHeight", "x-height"]
  ]), isJavaScriptProtocol = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function sanitizeURL(url) {
    return isJavaScriptProtocol.test("" + url) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : url;
  }
  function noop$1() {
  }
  var currentReplayingEvent = null;
  function getEventTarget(nativeEvent) {
    nativeEvent = nativeEvent.target || nativeEvent.srcElement || window;
    nativeEvent.correspondingUseElement && (nativeEvent = nativeEvent.correspondingUseElement);
    return 3 === nativeEvent.nodeType ? nativeEvent.parentNode : nativeEvent;
  }
  var restoreTarget = null, restoreQueue = null;
  function restoreStateOfTarget(target) {
    var internalInstance = getInstanceFromNode(target);
    if (internalInstance && (target = internalInstance.stateNode)) {
      var props = target[internalPropsKey] || null;
      a: switch (target = internalInstance.stateNode, internalInstance.type) {
        case "input":
          updateInput(
            target,
            props.value,
            props.defaultValue,
            props.defaultValue,
            props.checked,
            props.defaultChecked,
            props.type,
            props.name
          );
          internalInstance = props.name;
          if ("radio" === props.type && null != internalInstance) {
            for (props = target; props.parentNode; ) props = props.parentNode;
            props = props.querySelectorAll(
              'input[name="' + escapeSelectorAttributeValueInsideDoubleQuotes(
                "" + internalInstance
              ) + '"][type="radio"]'
            );
            for (internalInstance = 0; internalInstance < props.length; internalInstance++) {
              var otherNode = props[internalInstance];
              if (otherNode !== target && otherNode.form === target.form) {
                var otherProps = otherNode[internalPropsKey] || null;
                if (!otherProps) throw Error(formatProdErrorMessage(90));
                updateInput(
                  otherNode,
                  otherProps.value,
                  otherProps.defaultValue,
                  otherProps.defaultValue,
                  otherProps.checked,
                  otherProps.defaultChecked,
                  otherProps.type,
                  otherProps.name
                );
              }
            }
            for (internalInstance = 0; internalInstance < props.length; internalInstance++)
              otherNode = props[internalInstance], otherNode.form === target.form && updateValueIfChanged(otherNode);
          }
          break a;
        case "textarea":
          updateTextarea(target, props.value, props.defaultValue);
          break a;
        case "select":
          internalInstance = props.value, null != internalInstance && updateOptions(target, !!props.multiple, internalInstance, false);
      }
    }
  }
  var isInsideEventHandler = false;
  function batchedUpdates$1(fn, a, b) {
    if (isInsideEventHandler) return fn(a, b);
    isInsideEventHandler = true;
    try {
      var JSCompiler_inline_result = fn(a);
      return JSCompiler_inline_result;
    } finally {
      if (isInsideEventHandler = false, null !== restoreTarget || null !== restoreQueue) {
        if (flushSyncWork$1(), restoreTarget && (a = restoreTarget, fn = restoreQueue, restoreQueue = restoreTarget = null, restoreStateOfTarget(a), fn))
          for (a = 0; a < fn.length; a++) restoreStateOfTarget(fn[a]);
      }
    }
  }
  function getListener(inst, registrationName) {
    var stateNode = inst.stateNode;
    if (null === stateNode) return null;
    var props = stateNode[internalPropsKey] || null;
    if (null === props) return null;
    stateNode = props[registrationName];
    a: switch (registrationName) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        (props = !props.disabled) || (inst = inst.type, props = !("button" === inst || "input" === inst || "select" === inst || "textarea" === inst));
        inst = !props;
        break a;
      default:
        inst = false;
    }
    if (inst) return null;
    if (stateNode && "function" !== typeof stateNode)
      throw Error(
        formatProdErrorMessage(231, registrationName, typeof stateNode)
      );
    return stateNode;
  }
  var canUseDOM2 = !("undefined" === typeof window || "undefined" === typeof window.document || "undefined" === typeof window.document.createElement), passiveBrowserEventsSupported = false;
  if (canUseDOM2)
    try {
      var options = {};
      Object.defineProperty(options, "passive", {
        get: function() {
          passiveBrowserEventsSupported = true;
        }
      });
      window.addEventListener("test", options, options);
      window.removeEventListener("test", options, options);
    } catch (e) {
      passiveBrowserEventsSupported = false;
    }
  var root = null, startText = null, fallbackText = null;
  function getData() {
    if (fallbackText) return fallbackText;
    var start, startValue = startText, startLength = startValue.length, end, endValue = "value" in root ? root.value : root.textContent, endLength = endValue.length;
    for (start = 0; start < startLength && startValue[start] === endValue[start]; start++) ;
    var minEnd = startLength - start;
    for (end = 1; end <= minEnd && startValue[startLength - end] === endValue[endLength - end]; end++) ;
    return fallbackText = endValue.slice(start, 1 < end ? 1 - end : void 0);
  }
  function getEventCharCode(nativeEvent) {
    var keyCode = nativeEvent.keyCode;
    "charCode" in nativeEvent ? (nativeEvent = nativeEvent.charCode, 0 === nativeEvent && 13 === keyCode && (nativeEvent = 13)) : nativeEvent = keyCode;
    10 === nativeEvent && (nativeEvent = 13);
    return 32 <= nativeEvent || 13 === nativeEvent ? nativeEvent : 0;
  }
  function functionThatReturnsTrue() {
    return true;
  }
  function functionThatReturnsFalse() {
    return false;
  }
  function createSyntheticEvent(Interface) {
    function SyntheticBaseEvent(reactName, reactEventType, targetInst, nativeEvent, nativeEventTarget) {
      this._reactName = reactName;
      this._targetInst = targetInst;
      this.type = reactEventType;
      this.nativeEvent = nativeEvent;
      this.target = nativeEventTarget;
      this.currentTarget = null;
      for (var propName in Interface)
        Interface.hasOwnProperty(propName) && (reactName = Interface[propName], this[propName] = reactName ? reactName(nativeEvent) : nativeEvent[propName]);
      this.isDefaultPrevented = (null != nativeEvent.defaultPrevented ? nativeEvent.defaultPrevented : false === nativeEvent.returnValue) ? functionThatReturnsTrue : functionThatReturnsFalse;
      this.isPropagationStopped = functionThatReturnsFalse;
      return this;
    }
    assign(SyntheticBaseEvent.prototype, {
      preventDefault: function() {
        this.defaultPrevented = true;
        var event = this.nativeEvent;
        event && (event.preventDefault ? event.preventDefault() : "unknown" !== typeof event.returnValue && (event.returnValue = false), this.isDefaultPrevented = functionThatReturnsTrue);
      },
      stopPropagation: function() {
        var event = this.nativeEvent;
        event && (event.stopPropagation ? event.stopPropagation() : "unknown" !== typeof event.cancelBubble && (event.cancelBubble = true), this.isPropagationStopped = functionThatReturnsTrue);
      },
      persist: function() {
      },
      isPersistent: functionThatReturnsTrue
    });
    return SyntheticBaseEvent;
  }
  var EventInterface = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(event) {
      return event.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, SyntheticEvent = createSyntheticEvent(EventInterface), UIEventInterface = assign({}, EventInterface, { view: 0, detail: 0 }), SyntheticUIEvent = createSyntheticEvent(UIEventInterface), lastMovementX, lastMovementY, lastMouseEvent, MouseEventInterface = assign({}, UIEventInterface, {
    screenX: 0,
    screenY: 0,
    clientX: 0,
    clientY: 0,
    pageX: 0,
    pageY: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    getModifierState: getEventModifierState,
    button: 0,
    buttons: 0,
    relatedTarget: function(event) {
      return void 0 === event.relatedTarget ? event.fromElement === event.srcElement ? event.toElement : event.fromElement : event.relatedTarget;
    },
    movementX: function(event) {
      if ("movementX" in event) return event.movementX;
      event !== lastMouseEvent && (lastMouseEvent && "mousemove" === event.type ? (lastMovementX = event.screenX - lastMouseEvent.screenX, lastMovementY = event.screenY - lastMouseEvent.screenY) : lastMovementY = lastMovementX = 0, lastMouseEvent = event);
      return lastMovementX;
    },
    movementY: function(event) {
      return "movementY" in event ? event.movementY : lastMovementY;
    }
  }), SyntheticMouseEvent = createSyntheticEvent(MouseEventInterface), DragEventInterface = assign({}, MouseEventInterface, { dataTransfer: 0 }), SyntheticDragEvent = createSyntheticEvent(DragEventInterface), FocusEventInterface = assign({}, UIEventInterface, { relatedTarget: 0 }), SyntheticFocusEvent = createSyntheticEvent(FocusEventInterface), AnimationEventInterface = assign({}, EventInterface, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), SyntheticAnimationEvent = createSyntheticEvent(AnimationEventInterface), ClipboardEventInterface = assign({}, EventInterface, {
    clipboardData: function(event) {
      return "clipboardData" in event ? event.clipboardData : window.clipboardData;
    }
  }), SyntheticClipboardEvent = createSyntheticEvent(ClipboardEventInterface), CompositionEventInterface = assign({}, EventInterface, { data: 0 }), SyntheticCompositionEvent = createSyntheticEvent(CompositionEventInterface), normalizeKey = {
    Esc: "Escape",
    Spacebar: " ",
    Left: "ArrowLeft",
    Up: "ArrowUp",
    Right: "ArrowRight",
    Down: "ArrowDown",
    Del: "Delete",
    Win: "OS",
    Menu: "ContextMenu",
    Apps: "ContextMenu",
    Scroll: "ScrollLock",
    MozPrintableKey: "Unidentified"
  }, translateToKey = {
    8: "Backspace",
    9: "Tab",
    12: "Clear",
    13: "Enter",
    16: "Shift",
    17: "Control",
    18: "Alt",
    19: "Pause",
    20: "CapsLock",
    27: "Escape",
    32: " ",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    45: "Insert",
    46: "Delete",
    112: "F1",
    113: "F2",
    114: "F3",
    115: "F4",
    116: "F5",
    117: "F6",
    118: "F7",
    119: "F8",
    120: "F9",
    121: "F10",
    122: "F11",
    123: "F12",
    144: "NumLock",
    145: "ScrollLock",
    224: "Meta"
  }, modifierKeyToProp = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function modifierStateGetter(keyArg) {
    var nativeEvent = this.nativeEvent;
    return nativeEvent.getModifierState ? nativeEvent.getModifierState(keyArg) : (keyArg = modifierKeyToProp[keyArg]) ? !!nativeEvent[keyArg] : false;
  }
  function getEventModifierState() {
    return modifierStateGetter;
  }
  var KeyboardEventInterface = assign({}, UIEventInterface, {
    key: function(nativeEvent) {
      if (nativeEvent.key) {
        var key = normalizeKey[nativeEvent.key] || nativeEvent.key;
        if ("Unidentified" !== key) return key;
      }
      return "keypress" === nativeEvent.type ? (nativeEvent = getEventCharCode(nativeEvent), 13 === nativeEvent ? "Enter" : String.fromCharCode(nativeEvent)) : "keydown" === nativeEvent.type || "keyup" === nativeEvent.type ? translateToKey[nativeEvent.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: getEventModifierState,
    charCode: function(event) {
      return "keypress" === event.type ? getEventCharCode(event) : 0;
    },
    keyCode: function(event) {
      return "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
    },
    which: function(event) {
      return "keypress" === event.type ? getEventCharCode(event) : "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
    }
  }), SyntheticKeyboardEvent = createSyntheticEvent(KeyboardEventInterface), PointerEventInterface = assign({}, MouseEventInterface, {
    pointerId: 0,
    width: 0,
    height: 0,
    pressure: 0,
    tangentialPressure: 0,
    tiltX: 0,
    tiltY: 0,
    twist: 0,
    pointerType: 0,
    isPrimary: 0
  }), SyntheticPointerEvent = createSyntheticEvent(PointerEventInterface), TouchEventInterface = assign({}, UIEventInterface, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: getEventModifierState
  }), SyntheticTouchEvent = createSyntheticEvent(TouchEventInterface), TransitionEventInterface = assign({}, EventInterface, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), SyntheticTransitionEvent = createSyntheticEvent(TransitionEventInterface), WheelEventInterface = assign({}, MouseEventInterface, {
    deltaX: function(event) {
      return "deltaX" in event ? event.deltaX : "wheelDeltaX" in event ? -event.wheelDeltaX : 0;
    },
    deltaY: function(event) {
      return "deltaY" in event ? event.deltaY : "wheelDeltaY" in event ? -event.wheelDeltaY : "wheelDelta" in event ? -event.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), SyntheticWheelEvent = createSyntheticEvent(WheelEventInterface), ToggleEventInterface = assign({}, EventInterface, {
    newState: 0,
    oldState: 0
  }), SyntheticToggleEvent = createSyntheticEvent(ToggleEventInterface), END_KEYCODES = [9, 13, 27, 32], canUseCompositionEvent = canUseDOM2 && "CompositionEvent" in window, documentMode = null;
  canUseDOM2 && "documentMode" in document && (documentMode = document.documentMode);
  var canUseTextInputEvent = canUseDOM2 && "TextEvent" in window && !documentMode, useFallbackCompositionData = canUseDOM2 && (!canUseCompositionEvent || documentMode && 8 < documentMode && 11 >= documentMode), SPACEBAR_CHAR = String.fromCharCode(32), hasSpaceKeypress = false;
  function isFallbackCompositionEnd(domEventName, nativeEvent) {
    switch (domEventName) {
      case "keyup":
        return -1 !== END_KEYCODES.indexOf(nativeEvent.keyCode);
      case "keydown":
        return 229 !== nativeEvent.keyCode;
      case "keypress":
      case "mousedown":
      case "focusout":
        return true;
      default:
        return false;
    }
  }
  function getDataFromCustomEvent(nativeEvent) {
    nativeEvent = nativeEvent.detail;
    return "object" === typeof nativeEvent && "data" in nativeEvent ? nativeEvent.data : null;
  }
  var isComposing = false;
  function getNativeBeforeInputChars(domEventName, nativeEvent) {
    switch (domEventName) {
      case "compositionend":
        return getDataFromCustomEvent(nativeEvent);
      case "keypress":
        if (32 !== nativeEvent.which) return null;
        hasSpaceKeypress = true;
        return SPACEBAR_CHAR;
      case "textInput":
        return domEventName = nativeEvent.data, domEventName === SPACEBAR_CHAR && hasSpaceKeypress ? null : domEventName;
      default:
        return null;
    }
  }
  function getFallbackBeforeInputChars(domEventName, nativeEvent) {
    if (isComposing)
      return "compositionend" === domEventName || !canUseCompositionEvent && isFallbackCompositionEnd(domEventName, nativeEvent) ? (domEventName = getData(), fallbackText = startText = root = null, isComposing = false, domEventName) : null;
    switch (domEventName) {
      case "paste":
        return null;
      case "keypress":
        if (!(nativeEvent.ctrlKey || nativeEvent.altKey || nativeEvent.metaKey) || nativeEvent.ctrlKey && nativeEvent.altKey) {
          if (nativeEvent.char && 1 < nativeEvent.char.length)
            return nativeEvent.char;
          if (nativeEvent.which) return String.fromCharCode(nativeEvent.which);
        }
        return null;
      case "compositionend":
        return useFallbackCompositionData && "ko" !== nativeEvent.locale ? null : nativeEvent.data;
      default:
        return null;
    }
  }
  var supportedInputTypes = {
    color: true,
    date: true,
    datetime: true,
    "datetime-local": true,
    email: true,
    month: true,
    number: true,
    password: true,
    range: true,
    search: true,
    tel: true,
    text: true,
    time: true,
    url: true,
    week: true
  };
  function isTextInputElement(elem) {
    var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
    return "input" === nodeName ? !!supportedInputTypes[elem.type] : "textarea" === nodeName ? true : false;
  }
  function createAndAccumulateChangeEvent(dispatchQueue, inst, nativeEvent, target) {
    restoreTarget ? restoreQueue ? restoreQueue.push(target) : restoreQueue = [target] : restoreTarget = target;
    inst = accumulateTwoPhaseListeners(inst, "onChange");
    0 < inst.length && (nativeEvent = new SyntheticEvent(
      "onChange",
      "change",
      null,
      nativeEvent,
      target
    ), dispatchQueue.push({ event: nativeEvent, listeners: inst }));
  }
  var activeElement$1 = null, activeElementInst$1 = null;
  function runEventInBatch(dispatchQueue) {
    processDispatchQueue(dispatchQueue, 0);
  }
  function getInstIfValueChanged(targetInst) {
    var targetNode = getNodeFromInstance(targetInst);
    if (updateValueIfChanged(targetNode)) return targetInst;
  }
  function getTargetInstForChangeEvent(domEventName, targetInst) {
    if ("change" === domEventName) return targetInst;
  }
  var isInputEventSupported = false;
  if (canUseDOM2) {
    var JSCompiler_inline_result$jscomp$286;
    if (canUseDOM2) {
      var isSupported$jscomp$inline_427 = "oninput" in document;
      if (!isSupported$jscomp$inline_427) {
        var element$jscomp$inline_428 = document.createElement("div");
        element$jscomp$inline_428.setAttribute("oninput", "return;");
        isSupported$jscomp$inline_427 = "function" === typeof element$jscomp$inline_428.oninput;
      }
      JSCompiler_inline_result$jscomp$286 = isSupported$jscomp$inline_427;
    } else JSCompiler_inline_result$jscomp$286 = false;
    isInputEventSupported = JSCompiler_inline_result$jscomp$286 && (!document.documentMode || 9 < document.documentMode);
  }
  function stopWatchingForValueChange() {
    activeElement$1 && (activeElement$1.detachEvent("onpropertychange", handlePropertyChange), activeElementInst$1 = activeElement$1 = null);
  }
  function handlePropertyChange(nativeEvent) {
    if ("value" === nativeEvent.propertyName && getInstIfValueChanged(activeElementInst$1)) {
      var dispatchQueue = [];
      createAndAccumulateChangeEvent(
        dispatchQueue,
        activeElementInst$1,
        nativeEvent,
        getEventTarget(nativeEvent)
      );
      batchedUpdates$1(runEventInBatch, dispatchQueue);
    }
  }
  function handleEventsForInputEventPolyfill(domEventName, target, targetInst) {
    "focusin" === domEventName ? (stopWatchingForValueChange(), activeElement$1 = target, activeElementInst$1 = targetInst, activeElement$1.attachEvent("onpropertychange", handlePropertyChange)) : "focusout" === domEventName && stopWatchingForValueChange();
  }
  function getTargetInstForInputEventPolyfill(domEventName) {
    if ("selectionchange" === domEventName || "keyup" === domEventName || "keydown" === domEventName)
      return getInstIfValueChanged(activeElementInst$1);
  }
  function getTargetInstForClickEvent(domEventName, targetInst) {
    if ("click" === domEventName) return getInstIfValueChanged(targetInst);
  }
  function getTargetInstForInputOrChangeEvent(domEventName, targetInst) {
    if ("input" === domEventName || "change" === domEventName)
      return getInstIfValueChanged(targetInst);
  }
  function is(x, y) {
    return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
  }
  var objectIs = "function" === typeof Object.is ? Object.is : is;
  function shallowEqual(objA, objB) {
    if (objectIs(objA, objB)) return true;
    if ("object" !== typeof objA || null === objA || "object" !== typeof objB || null === objB)
      return false;
    var keysA = Object.keys(objA), keysB = Object.keys(objB);
    if (keysA.length !== keysB.length) return false;
    for (keysB = 0; keysB < keysA.length; keysB++) {
      var currentKey = keysA[keysB];
      if (!hasOwnProperty.call(objB, currentKey) || !objectIs(objA[currentKey], objB[currentKey]))
        return false;
    }
    return true;
  }
  function getLeafNode(node) {
    for (; node && node.firstChild; ) node = node.firstChild;
    return node;
  }
  function getNodeForCharacterOffset(root2, offset) {
    var node = getLeafNode(root2);
    root2 = 0;
    for (var nodeEnd; node; ) {
      if (3 === node.nodeType) {
        nodeEnd = root2 + node.textContent.length;
        if (root2 <= offset && nodeEnd >= offset)
          return { node, offset: offset - root2 };
        root2 = nodeEnd;
      }
      a: {
        for (; node; ) {
          if (node.nextSibling) {
            node = node.nextSibling;
            break a;
          }
          node = node.parentNode;
        }
        node = void 0;
      }
      node = getLeafNode(node);
    }
  }
  function containsNode(outerNode, innerNode) {
    return outerNode && innerNode ? outerNode === innerNode ? true : outerNode && 3 === outerNode.nodeType ? false : innerNode && 3 === innerNode.nodeType ? containsNode(outerNode, innerNode.parentNode) : "contains" in outerNode ? outerNode.contains(innerNode) : outerNode.compareDocumentPosition ? !!(outerNode.compareDocumentPosition(innerNode) & 16) : false : false;
  }
  function getActiveElementDeep(containerInfo) {
    containerInfo = null != containerInfo && null != containerInfo.ownerDocument && null != containerInfo.ownerDocument.defaultView ? containerInfo.ownerDocument.defaultView : window;
    for (var element = getActiveElement(containerInfo.document); element instanceof containerInfo.HTMLIFrameElement; ) {
      try {
        var JSCompiler_inline_result = "string" === typeof element.contentWindow.location.href;
      } catch (err) {
        JSCompiler_inline_result = false;
      }
      if (JSCompiler_inline_result) containerInfo = element.contentWindow;
      else break;
      element = getActiveElement(containerInfo.document);
    }
    return element;
  }
  function hasSelectionCapabilities(elem) {
    var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
    return nodeName && ("input" === nodeName && ("text" === elem.type || "search" === elem.type || "tel" === elem.type || "url" === elem.type || "password" === elem.type) || "textarea" === nodeName || "true" === elem.contentEditable);
  }
  var skipSelectionChangeEvent = canUseDOM2 && "documentMode" in document && 11 >= document.documentMode, activeElement = null, activeElementInst = null, lastSelection = null, mouseDown = false;
  function constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget) {
    var doc = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget.document : 9 === nativeEventTarget.nodeType ? nativeEventTarget : nativeEventTarget.ownerDocument;
    mouseDown || null == activeElement || activeElement !== getActiveElement(doc) || (doc = activeElement, "selectionStart" in doc && hasSelectionCapabilities(doc) ? doc = { start: doc.selectionStart, end: doc.selectionEnd } : (doc = (doc.ownerDocument && doc.ownerDocument.defaultView || window).getSelection(), doc = {
      anchorNode: doc.anchorNode,
      anchorOffset: doc.anchorOffset,
      focusNode: doc.focusNode,
      focusOffset: doc.focusOffset
    }), lastSelection && shallowEqual(lastSelection, doc) || (lastSelection = doc, doc = accumulateTwoPhaseListeners(activeElementInst, "onSelect"), 0 < doc.length && (nativeEvent = new SyntheticEvent(
      "onSelect",
      "select",
      null,
      nativeEvent,
      nativeEventTarget
    ), dispatchQueue.push({ event: nativeEvent, listeners: doc }), nativeEvent.target = activeElement)));
  }
  function makePrefixMap(styleProp, eventName) {
    var prefixes = {};
    prefixes[styleProp.toLowerCase()] = eventName.toLowerCase();
    prefixes["Webkit" + styleProp] = "webkit" + eventName;
    prefixes["Moz" + styleProp] = "moz" + eventName;
    return prefixes;
  }
  var vendorPrefixes = {
    animationend: makePrefixMap("Animation", "AnimationEnd"),
    animationiteration: makePrefixMap("Animation", "AnimationIteration"),
    animationstart: makePrefixMap("Animation", "AnimationStart"),
    transitionrun: makePrefixMap("Transition", "TransitionRun"),
    transitionstart: makePrefixMap("Transition", "TransitionStart"),
    transitioncancel: makePrefixMap("Transition", "TransitionCancel"),
    transitionend: makePrefixMap("Transition", "TransitionEnd")
  }, prefixedEventNames = {}, style = {};
  canUseDOM2 && (style = document.createElement("div").style, "AnimationEvent" in window || (delete vendorPrefixes.animationend.animation, delete vendorPrefixes.animationiteration.animation, delete vendorPrefixes.animationstart.animation), "TransitionEvent" in window || delete vendorPrefixes.transitionend.transition);
  function getVendorPrefixedEventName(eventName) {
    if (prefixedEventNames[eventName]) return prefixedEventNames[eventName];
    if (!vendorPrefixes[eventName]) return eventName;
    var prefixMap = vendorPrefixes[eventName], styleProp;
    for (styleProp in prefixMap)
      if (prefixMap.hasOwnProperty(styleProp) && styleProp in style)
        return prefixedEventNames[eventName] = prefixMap[styleProp];
    return eventName;
  }
  var ANIMATION_END = getVendorPrefixedEventName("animationend"), ANIMATION_ITERATION = getVendorPrefixedEventName("animationiteration"), ANIMATION_START = getVendorPrefixedEventName("animationstart"), TRANSITION_RUN = getVendorPrefixedEventName("transitionrun"), TRANSITION_START = getVendorPrefixedEventName("transitionstart"), TRANSITION_CANCEL = getVendorPrefixedEventName("transitioncancel"), TRANSITION_END = getVendorPrefixedEventName("transitionend"), topLevelEventsToReactNames = /* @__PURE__ */ new Map(), simpleEventPluginEvents = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  simpleEventPluginEvents.push("scrollEnd");
  function registerSimpleEvent(domEventName, reactName) {
    topLevelEventsToReactNames.set(domEventName, reactName);
    registerTwoPhaseEvent(reactName, [domEventName]);
  }
  var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
    if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
      var event = new window.ErrorEvent("error", {
        bubbles: true,
        cancelable: true,
        message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
        error
      });
      if (!window.dispatchEvent(event)) return;
    } else if ("object" === typeof process && "function" === typeof process.emit) {
      process.emit("uncaughtException", error);
      return;
    }
    console.error(error);
  }, concurrentQueues = [], concurrentQueuesIndex = 0, concurrentlyUpdatedLanes = 0;
  function finishQueueingConcurrentUpdates() {
    for (var endIndex = concurrentQueuesIndex, i = concurrentlyUpdatedLanes = concurrentQueuesIndex = 0; i < endIndex; ) {
      var fiber = concurrentQueues[i];
      concurrentQueues[i++] = null;
      var queue = concurrentQueues[i];
      concurrentQueues[i++] = null;
      var update = concurrentQueues[i];
      concurrentQueues[i++] = null;
      var lane = concurrentQueues[i];
      concurrentQueues[i++] = null;
      if (null !== queue && null !== update) {
        var pending = queue.pending;
        null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
        queue.pending = update;
      }
      0 !== lane && markUpdateLaneFromFiberToRoot(fiber, update, lane);
    }
  }
  function enqueueUpdate$1(fiber, queue, update, lane) {
    concurrentQueues[concurrentQueuesIndex++] = fiber;
    concurrentQueues[concurrentQueuesIndex++] = queue;
    concurrentQueues[concurrentQueuesIndex++] = update;
    concurrentQueues[concurrentQueuesIndex++] = lane;
    concurrentlyUpdatedLanes |= lane;
    fiber.lanes |= lane;
    fiber = fiber.alternate;
    null !== fiber && (fiber.lanes |= lane);
  }
  function enqueueConcurrentHookUpdate(fiber, queue, update, lane) {
    enqueueUpdate$1(fiber, queue, update, lane);
    return getRootForUpdatedFiber(fiber);
  }
  function enqueueConcurrentRenderForLane(fiber, lane) {
    enqueueUpdate$1(fiber, null, null, lane);
    return getRootForUpdatedFiber(fiber);
  }
  function markUpdateLaneFromFiberToRoot(sourceFiber, update, lane) {
    sourceFiber.lanes |= lane;
    var alternate = sourceFiber.alternate;
    null !== alternate && (alternate.lanes |= lane);
    for (var isHidden = false, parent = sourceFiber.return; null !== parent; )
      parent.childLanes |= lane, alternate = parent.alternate, null !== alternate && (alternate.childLanes |= lane), 22 === parent.tag && (sourceFiber = parent.stateNode, null === sourceFiber || sourceFiber._visibility & 1 || (isHidden = true)), sourceFiber = parent, parent = parent.return;
    return 3 === sourceFiber.tag ? (parent = sourceFiber.stateNode, isHidden && null !== update && (isHidden = 31 - clz32(lane), sourceFiber = parent.hiddenUpdates, alternate = sourceFiber[isHidden], null === alternate ? sourceFiber[isHidden] = [update] : alternate.push(update), update.lane = lane | 536870912), parent) : null;
  }
  function getRootForUpdatedFiber(sourceFiber) {
    if (50 < nestedUpdateCount)
      throw nestedUpdateCount = 0, rootWithNestedUpdates = null, Error(formatProdErrorMessage(185));
    for (var parent = sourceFiber.return; null !== parent; )
      sourceFiber = parent, parent = sourceFiber.return;
    return 3 === sourceFiber.tag ? sourceFiber.stateNode : null;
  }
  var emptyContextObject = {};
  function FiberNode(tag, pendingProps, key, mode) {
    this.tag = tag;
    this.key = key;
    this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null;
    this.index = 0;
    this.refCleanup = this.ref = null;
    this.pendingProps = pendingProps;
    this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null;
    this.mode = mode;
    this.subtreeFlags = this.flags = 0;
    this.deletions = null;
    this.childLanes = this.lanes = 0;
    this.alternate = null;
  }
  function createFiberImplClass(tag, pendingProps, key, mode) {
    return new FiberNode(tag, pendingProps, key, mode);
  }
  function shouldConstruct(Component) {
    Component = Component.prototype;
    return !(!Component || !Component.isReactComponent);
  }
  function createWorkInProgress(current, pendingProps) {
    var workInProgress2 = current.alternate;
    null === workInProgress2 ? (workInProgress2 = createFiberImplClass(
      current.tag,
      pendingProps,
      current.key,
      current.mode
    ), workInProgress2.elementType = current.elementType, workInProgress2.type = current.type, workInProgress2.stateNode = current.stateNode, workInProgress2.alternate = current, current.alternate = workInProgress2) : (workInProgress2.pendingProps = pendingProps, workInProgress2.type = current.type, workInProgress2.flags = 0, workInProgress2.subtreeFlags = 0, workInProgress2.deletions = null);
    workInProgress2.flags = current.flags & 65011712;
    workInProgress2.childLanes = current.childLanes;
    workInProgress2.lanes = current.lanes;
    workInProgress2.child = current.child;
    workInProgress2.memoizedProps = current.memoizedProps;
    workInProgress2.memoizedState = current.memoizedState;
    workInProgress2.updateQueue = current.updateQueue;
    pendingProps = current.dependencies;
    workInProgress2.dependencies = null === pendingProps ? null : { lanes: pendingProps.lanes, firstContext: pendingProps.firstContext };
    workInProgress2.sibling = current.sibling;
    workInProgress2.index = current.index;
    workInProgress2.ref = current.ref;
    workInProgress2.refCleanup = current.refCleanup;
    return workInProgress2;
  }
  function resetWorkInProgress(workInProgress2, renderLanes2) {
    workInProgress2.flags &= 65011714;
    var current = workInProgress2.alternate;
    null === current ? (workInProgress2.childLanes = 0, workInProgress2.lanes = renderLanes2, workInProgress2.child = null, workInProgress2.subtreeFlags = 0, workInProgress2.memoizedProps = null, workInProgress2.memoizedState = null, workInProgress2.updateQueue = null, workInProgress2.dependencies = null, workInProgress2.stateNode = null) : (workInProgress2.childLanes = current.childLanes, workInProgress2.lanes = current.lanes, workInProgress2.child = current.child, workInProgress2.subtreeFlags = 0, workInProgress2.deletions = null, workInProgress2.memoizedProps = current.memoizedProps, workInProgress2.memoizedState = current.memoizedState, workInProgress2.updateQueue = current.updateQueue, workInProgress2.type = current.type, renderLanes2 = current.dependencies, workInProgress2.dependencies = null === renderLanes2 ? null : {
      lanes: renderLanes2.lanes,
      firstContext: renderLanes2.firstContext
    });
    return workInProgress2;
  }
  function createFiberFromTypeAndProps(type, key, pendingProps, owner, mode, lanes) {
    var fiberTag = 0;
    owner = type;
    if ("function" === typeof type) shouldConstruct(type) && (fiberTag = 1);
    else if ("string" === typeof type)
      fiberTag = isHostHoistableType(
        type,
        pendingProps,
        contextStackCursor.current
      ) ? 26 : "html" === type || "head" === type || "body" === type ? 27 : 5;
    else
      a: switch (type) {
        case REACT_ACTIVITY_TYPE:
          return type = createFiberImplClass(31, pendingProps, key, mode), type.elementType = REACT_ACTIVITY_TYPE, type.lanes = lanes, type;
        case REACT_FRAGMENT_TYPE:
          return createFiberFromFragment(pendingProps.children, mode, lanes, key);
        case REACT_STRICT_MODE_TYPE:
          fiberTag = 8;
          mode |= 24;
          break;
        case REACT_PROFILER_TYPE:
          return type = createFiberImplClass(12, pendingProps, key, mode | 2), type.elementType = REACT_PROFILER_TYPE, type.lanes = lanes, type;
        case REACT_SUSPENSE_TYPE:
          return type = createFiberImplClass(13, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_TYPE, type.lanes = lanes, type;
        case REACT_SUSPENSE_LIST_TYPE:
          return type = createFiberImplClass(19, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_LIST_TYPE, type.lanes = lanes, type;
        default:
          if ("object" === typeof type && null !== type)
            switch (type.$$typeof) {
              case REACT_CONTEXT_TYPE:
                fiberTag = 10;
                break a;
              case REACT_CONSUMER_TYPE:
                fiberTag = 9;
                break a;
              case REACT_FORWARD_REF_TYPE:
                fiberTag = 11;
                break a;
              case REACT_MEMO_TYPE:
                fiberTag = 14;
                break a;
              case REACT_LAZY_TYPE:
                fiberTag = 16;
                owner = null;
                break a;
            }
          fiberTag = 29;
          pendingProps = Error(
            formatProdErrorMessage(130, null === type ? "null" : typeof type, "")
          );
          owner = null;
      }
    key = createFiberImplClass(fiberTag, pendingProps, key, mode);
    key.elementType = type;
    key.type = owner;
    key.lanes = lanes;
    return key;
  }
  function createFiberFromFragment(elements, mode, lanes, key) {
    elements = createFiberImplClass(7, elements, key, mode);
    elements.lanes = lanes;
    return elements;
  }
  function createFiberFromText(content, mode, lanes) {
    content = createFiberImplClass(6, content, null, mode);
    content.lanes = lanes;
    return content;
  }
  function createFiberFromDehydratedFragment(dehydratedNode) {
    var fiber = createFiberImplClass(18, null, null, 0);
    fiber.stateNode = dehydratedNode;
    return fiber;
  }
  function createFiberFromPortal(portal, mode, lanes) {
    mode = createFiberImplClass(
      4,
      null !== portal.children ? portal.children : [],
      portal.key,
      mode
    );
    mode.lanes = lanes;
    mode.stateNode = {
      containerInfo: portal.containerInfo,
      pendingChildren: null,
      implementation: portal.implementation
    };
    return mode;
  }
  var CapturedStacks = /* @__PURE__ */ new WeakMap();
  function createCapturedValueAtFiber(value, source) {
    if ("object" === typeof value && null !== value) {
      var existing = CapturedStacks.get(value);
      if (void 0 !== existing) return existing;
      source = {
        value,
        source,
        stack: getStackByFiberInDevAndProd(source)
      };
      CapturedStacks.set(value, source);
      return source;
    }
    return {
      value,
      source,
      stack: getStackByFiberInDevAndProd(source)
    };
  }
  var forkStack = [], forkStackIndex = 0, treeForkProvider = null, treeForkCount = 0, idStack = [], idStackIndex = 0, treeContextProvider = null, treeContextId = 1, treeContextOverflow = "";
  function pushTreeFork(workInProgress2, totalChildren) {
    forkStack[forkStackIndex++] = treeForkCount;
    forkStack[forkStackIndex++] = treeForkProvider;
    treeForkProvider = workInProgress2;
    treeForkCount = totalChildren;
  }
  function pushTreeId(workInProgress2, totalChildren, index2) {
    idStack[idStackIndex++] = treeContextId;
    idStack[idStackIndex++] = treeContextOverflow;
    idStack[idStackIndex++] = treeContextProvider;
    treeContextProvider = workInProgress2;
    var baseIdWithLeadingBit = treeContextId;
    workInProgress2 = treeContextOverflow;
    var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
    baseIdWithLeadingBit &= ~(1 << baseLength);
    index2 += 1;
    var length = 32 - clz32(totalChildren) + baseLength;
    if (30 < length) {
      var numberOfOverflowBits = baseLength - baseLength % 5;
      length = (baseIdWithLeadingBit & (1 << numberOfOverflowBits) - 1).toString(32);
      baseIdWithLeadingBit >>= numberOfOverflowBits;
      baseLength -= numberOfOverflowBits;
      treeContextId = 1 << 32 - clz32(totalChildren) + baseLength | index2 << baseLength | baseIdWithLeadingBit;
      treeContextOverflow = length + workInProgress2;
    } else
      treeContextId = 1 << length | index2 << baseLength | baseIdWithLeadingBit, treeContextOverflow = workInProgress2;
  }
  function pushMaterializedTreeId(workInProgress2) {
    null !== workInProgress2.return && (pushTreeFork(workInProgress2, 1), pushTreeId(workInProgress2, 1, 0));
  }
  function popTreeContext(workInProgress2) {
    for (; workInProgress2 === treeForkProvider; )
      treeForkProvider = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null, treeForkCount = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null;
    for (; workInProgress2 === treeContextProvider; )
      treeContextProvider = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextOverflow = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextId = idStack[--idStackIndex], idStack[idStackIndex] = null;
  }
  function restoreSuspendedTreeContext(workInProgress2, suspendedContext) {
    idStack[idStackIndex++] = treeContextId;
    idStack[idStackIndex++] = treeContextOverflow;
    idStack[idStackIndex++] = treeContextProvider;
    treeContextId = suspendedContext.id;
    treeContextOverflow = suspendedContext.overflow;
    treeContextProvider = workInProgress2;
  }
  var hydrationParentFiber = null, nextHydratableInstance = null, isHydrating = false, hydrationErrors = null, rootOrSingletonContext = false, HydrationMismatchException = Error(formatProdErrorMessage(519));
  function throwOnHydrationMismatch(fiber) {
    var error = Error(
      formatProdErrorMessage(
        418,
        1 < arguments.length && void 0 !== arguments[1] && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    queueHydrationError(createCapturedValueAtFiber(error, fiber));
    throw HydrationMismatchException;
  }
  function prepareToHydrateHostInstance(fiber) {
    var instance = fiber.stateNode, type = fiber.type, props = fiber.memoizedProps;
    instance[internalInstanceKey] = fiber;
    instance[internalPropsKey] = props;
    switch (type) {
      case "dialog":
        listenToNonDelegatedEvent("cancel", instance);
        listenToNonDelegatedEvent("close", instance);
        break;
      case "iframe":
      case "object":
      case "embed":
        listenToNonDelegatedEvent("load", instance);
        break;
      case "video":
      case "audio":
        for (type = 0; type < mediaEventTypes.length; type++)
          listenToNonDelegatedEvent(mediaEventTypes[type], instance);
        break;
      case "source":
        listenToNonDelegatedEvent("error", instance);
        break;
      case "img":
      case "image":
      case "link":
        listenToNonDelegatedEvent("error", instance);
        listenToNonDelegatedEvent("load", instance);
        break;
      case "details":
        listenToNonDelegatedEvent("toggle", instance);
        break;
      case "input":
        listenToNonDelegatedEvent("invalid", instance);
        initInput(
          instance,
          props.value,
          props.defaultValue,
          props.checked,
          props.defaultChecked,
          props.type,
          props.name,
          true
        );
        break;
      case "select":
        listenToNonDelegatedEvent("invalid", instance);
        break;
      case "textarea":
        listenToNonDelegatedEvent("invalid", instance), initTextarea(instance, props.value, props.defaultValue, props.children);
    }
    type = props.children;
    "string" !== typeof type && "number" !== typeof type && "bigint" !== typeof type || instance.textContent === "" + type || true === props.suppressHydrationWarning || checkForUnmatchedText(instance.textContent, type) ? (null != props.popover && (listenToNonDelegatedEvent("beforetoggle", instance), listenToNonDelegatedEvent("toggle", instance)), null != props.onScroll && listenToNonDelegatedEvent("scroll", instance), null != props.onScrollEnd && listenToNonDelegatedEvent("scrollend", instance), null != props.onClick && (instance.onclick = noop$1), instance = true) : instance = false;
    instance || throwOnHydrationMismatch(fiber, true);
  }
  function popToNextHostParent(fiber) {
    for (hydrationParentFiber = fiber.return; hydrationParentFiber; )
      switch (hydrationParentFiber.tag) {
        case 5:
        case 31:
        case 13:
          rootOrSingletonContext = false;
          return;
        case 27:
        case 3:
          rootOrSingletonContext = true;
          return;
        default:
          hydrationParentFiber = hydrationParentFiber.return;
      }
  }
  function popHydrationState(fiber) {
    if (fiber !== hydrationParentFiber) return false;
    if (!isHydrating) return popToNextHostParent(fiber), isHydrating = true, false;
    var tag = fiber.tag, JSCompiler_temp;
    if (JSCompiler_temp = 3 !== tag && 27 !== tag) {
      if (JSCompiler_temp = 5 === tag)
        JSCompiler_temp = fiber.type, JSCompiler_temp = !("form" !== JSCompiler_temp && "button" !== JSCompiler_temp) || shouldSetTextContent(fiber.type, fiber.memoizedProps);
      JSCompiler_temp = !JSCompiler_temp;
    }
    JSCompiler_temp && nextHydratableInstance && throwOnHydrationMismatch(fiber);
    popToNextHostParent(fiber);
    if (13 === tag) {
      fiber = fiber.memoizedState;
      fiber = null !== fiber ? fiber.dehydrated : null;
      if (!fiber) throw Error(formatProdErrorMessage(317));
      nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
    } else if (31 === tag) {
      fiber = fiber.memoizedState;
      fiber = null !== fiber ? fiber.dehydrated : null;
      if (!fiber) throw Error(formatProdErrorMessage(317));
      nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
    } else
      27 === tag ? (tag = nextHydratableInstance, isSingletonScope(fiber.type) ? (fiber = previousHydratableOnEnteringScopedSingleton, previousHydratableOnEnteringScopedSingleton = null, nextHydratableInstance = fiber) : nextHydratableInstance = tag) : nextHydratableInstance = hydrationParentFiber ? getNextHydratable(fiber.stateNode.nextSibling) : null;
    return true;
  }
  function resetHydrationState() {
    nextHydratableInstance = hydrationParentFiber = null;
    isHydrating = false;
  }
  function upgradeHydrationErrorsToRecoverable() {
    var queuedErrors = hydrationErrors;
    null !== queuedErrors && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = queuedErrors : workInProgressRootRecoverableErrors.push.apply(
      workInProgressRootRecoverableErrors,
      queuedErrors
    ), hydrationErrors = null);
    return queuedErrors;
  }
  function queueHydrationError(error) {
    null === hydrationErrors ? hydrationErrors = [error] : hydrationErrors.push(error);
  }
  var valueCursor = createCursor(null), currentlyRenderingFiber$1 = null, lastContextDependency = null;
  function pushProvider(providerFiber, context, nextValue) {
    push(valueCursor, context._currentValue);
    context._currentValue = nextValue;
  }
  function popProvider(context) {
    context._currentValue = valueCursor.current;
    pop(valueCursor);
  }
  function scheduleContextWorkOnParentPath(parent, renderLanes2, propagationRoot) {
    for (; null !== parent; ) {
      var alternate = parent.alternate;
      (parent.childLanes & renderLanes2) !== renderLanes2 ? (parent.childLanes |= renderLanes2, null !== alternate && (alternate.childLanes |= renderLanes2)) : null !== alternate && (alternate.childLanes & renderLanes2) !== renderLanes2 && (alternate.childLanes |= renderLanes2);
      if (parent === propagationRoot) break;
      parent = parent.return;
    }
  }
  function propagateContextChanges(workInProgress2, contexts, renderLanes2, forcePropagateEntireTree) {
    var fiber = workInProgress2.child;
    null !== fiber && (fiber.return = workInProgress2);
    for (; null !== fiber; ) {
      var list = fiber.dependencies;
      if (null !== list) {
        var nextFiber = fiber.child;
        list = list.firstContext;
        a: for (; null !== list; ) {
          var dependency = list;
          list = fiber;
          for (var i = 0; i < contexts.length; i++)
            if (dependency.context === contexts[i]) {
              list.lanes |= renderLanes2;
              dependency = list.alternate;
              null !== dependency && (dependency.lanes |= renderLanes2);
              scheduleContextWorkOnParentPath(
                list.return,
                renderLanes2,
                workInProgress2
              );
              forcePropagateEntireTree || (nextFiber = null);
              break a;
            }
          list = dependency.next;
        }
      } else if (18 === fiber.tag) {
        nextFiber = fiber.return;
        if (null === nextFiber) throw Error(formatProdErrorMessage(341));
        nextFiber.lanes |= renderLanes2;
        list = nextFiber.alternate;
        null !== list && (list.lanes |= renderLanes2);
        scheduleContextWorkOnParentPath(nextFiber, renderLanes2, workInProgress2);
        nextFiber = null;
      } else nextFiber = fiber.child;
      if (null !== nextFiber) nextFiber.return = fiber;
      else
        for (nextFiber = fiber; null !== nextFiber; ) {
          if (nextFiber === workInProgress2) {
            nextFiber = null;
            break;
          }
          fiber = nextFiber.sibling;
          if (null !== fiber) {
            fiber.return = nextFiber.return;
            nextFiber = fiber;
            break;
          }
          nextFiber = nextFiber.return;
        }
      fiber = nextFiber;
    }
  }
  function propagateParentContextChanges(current, workInProgress2, renderLanes2, forcePropagateEntireTree) {
    current = null;
    for (var parent = workInProgress2, isInsidePropagationBailout = false; null !== parent; ) {
      if (!isInsidePropagationBailout) {
        if (0 !== (parent.flags & 524288)) isInsidePropagationBailout = true;
        else if (0 !== (parent.flags & 262144)) break;
      }
      if (10 === parent.tag) {
        var currentParent = parent.alternate;
        if (null === currentParent) throw Error(formatProdErrorMessage(387));
        currentParent = currentParent.memoizedProps;
        if (null !== currentParent) {
          var context = parent.type;
          objectIs(parent.pendingProps.value, currentParent.value) || (null !== current ? current.push(context) : current = [context]);
        }
      } else if (parent === hostTransitionProviderCursor.current) {
        currentParent = parent.alternate;
        if (null === currentParent) throw Error(formatProdErrorMessage(387));
        currentParent.memoizedState.memoizedState !== parent.memoizedState.memoizedState && (null !== current ? current.push(HostTransitionContext) : current = [HostTransitionContext]);
      }
      parent = parent.return;
    }
    null !== current && propagateContextChanges(
      workInProgress2,
      current,
      renderLanes2,
      forcePropagateEntireTree
    );
    workInProgress2.flags |= 262144;
  }
  function checkIfContextChanged(currentDependencies) {
    for (currentDependencies = currentDependencies.firstContext; null !== currentDependencies; ) {
      if (!objectIs(
        currentDependencies.context._currentValue,
        currentDependencies.memoizedValue
      ))
        return true;
      currentDependencies = currentDependencies.next;
    }
    return false;
  }
  function prepareToReadContext(workInProgress2) {
    currentlyRenderingFiber$1 = workInProgress2;
    lastContextDependency = null;
    workInProgress2 = workInProgress2.dependencies;
    null !== workInProgress2 && (workInProgress2.firstContext = null);
  }
  function readContext(context) {
    return readContextForConsumer(currentlyRenderingFiber$1, context);
  }
  function readContextDuringReconciliation(consumer, context) {
    null === currentlyRenderingFiber$1 && prepareToReadContext(consumer);
    return readContextForConsumer(consumer, context);
  }
  function readContextForConsumer(consumer, context) {
    var value = context._currentValue;
    context = { context, memoizedValue: value, next: null };
    if (null === lastContextDependency) {
      if (null === consumer) throw Error(formatProdErrorMessage(308));
      lastContextDependency = context;
      consumer.dependencies = { lanes: 0, firstContext: context };
      consumer.flags |= 524288;
    } else lastContextDependency = lastContextDependency.next = context;
    return value;
  }
  var AbortControllerLocal = "undefined" !== typeof AbortController ? AbortController : function() {
    var listeners = [], signal = this.signal = {
      aborted: false,
      addEventListener: function(type, listener) {
        listeners.push(listener);
      }
    };
    this.abort = function() {
      signal.aborted = true;
      listeners.forEach(function(listener) {
        return listener();
      });
    };
  }, scheduleCallback$2 = Scheduler.unstable_scheduleCallback, NormalPriority = Scheduler.unstable_NormalPriority, CacheContext = {
    $$typeof: REACT_CONTEXT_TYPE,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function createCache() {
    return {
      controller: new AbortControllerLocal(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function releaseCache(cache) {
    cache.refCount--;
    0 === cache.refCount && scheduleCallback$2(NormalPriority, function() {
      cache.controller.abort();
    });
  }
  var currentEntangledListeners = null, currentEntangledPendingCount = 0, currentEntangledLane = 0, currentEntangledActionThenable = null;
  function entangleAsyncAction(transition, thenable) {
    if (null === currentEntangledListeners) {
      var entangledListeners = currentEntangledListeners = [];
      currentEntangledPendingCount = 0;
      currentEntangledLane = requestTransitionLane();
      currentEntangledActionThenable = {
        status: "pending",
        value: void 0,
        then: function(resolve) {
          entangledListeners.push(resolve);
        }
      };
    }
    currentEntangledPendingCount++;
    thenable.then(pingEngtangledActionScope, pingEngtangledActionScope);
    return thenable;
  }
  function pingEngtangledActionScope() {
    if (0 === --currentEntangledPendingCount && null !== currentEntangledListeners) {
      null !== currentEntangledActionThenable && (currentEntangledActionThenable.status = "fulfilled");
      var listeners = currentEntangledListeners;
      currentEntangledListeners = null;
      currentEntangledLane = 0;
      currentEntangledActionThenable = null;
      for (var i = 0; i < listeners.length; i++) (0, listeners[i])();
    }
  }
  function chainThenableValue(thenable, result) {
    var listeners = [], thenableWithOverride = {
      status: "pending",
      value: null,
      reason: null,
      then: function(resolve) {
        listeners.push(resolve);
      }
    };
    thenable.then(
      function() {
        thenableWithOverride.status = "fulfilled";
        thenableWithOverride.value = result;
        for (var i = 0; i < listeners.length; i++) (0, listeners[i])(result);
      },
      function(error) {
        thenableWithOverride.status = "rejected";
        thenableWithOverride.reason = error;
        for (error = 0; error < listeners.length; error++)
          (0, listeners[error])(void 0);
      }
    );
    return thenableWithOverride;
  }
  var prevOnStartTransitionFinish = ReactSharedInternals.S;
  ReactSharedInternals.S = function(transition, returnValue) {
    globalMostRecentTransitionTime = now();
    "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && entangleAsyncAction(transition, returnValue);
    null !== prevOnStartTransitionFinish && prevOnStartTransitionFinish(transition, returnValue);
  };
  var resumedCache = createCursor(null);
  function peekCacheFromPool() {
    var cacheResumedFromPreviousRender = resumedCache.current;
    return null !== cacheResumedFromPreviousRender ? cacheResumedFromPreviousRender : workInProgressRoot.pooledCache;
  }
  function pushTransition(offscreenWorkInProgress, prevCachePool) {
    null === prevCachePool ? push(resumedCache, resumedCache.current) : push(resumedCache, prevCachePool.pool);
  }
  function getSuspendedCache() {
    var cacheFromPool = peekCacheFromPool();
    return null === cacheFromPool ? null : { parent: CacheContext._currentValue, pool: cacheFromPool };
  }
  var SuspenseException = Error(formatProdErrorMessage(460)), SuspenseyCommitException = Error(formatProdErrorMessage(474)), SuspenseActionException = Error(formatProdErrorMessage(542)), noopSuspenseyCommitThenable = { then: function() {
  } };
  function isThenableResolved(thenable) {
    thenable = thenable.status;
    return "fulfilled" === thenable || "rejected" === thenable;
  }
  function trackUsedThenable(thenableState2, thenable, index2) {
    index2 = thenableState2[index2];
    void 0 === index2 ? thenableState2.push(thenable) : index2 !== thenable && (thenable.then(noop$1, noop$1), thenable = index2);
    switch (thenable.status) {
      case "fulfilled":
        return thenable.value;
      case "rejected":
        throw thenableState2 = thenable.reason, checkIfUseWrappedInAsyncCatch(thenableState2), thenableState2;
      default:
        if ("string" === typeof thenable.status) thenable.then(noop$1, noop$1);
        else {
          thenableState2 = workInProgressRoot;
          if (null !== thenableState2 && 100 < thenableState2.shellSuspendCounter)
            throw Error(formatProdErrorMessage(482));
          thenableState2 = thenable;
          thenableState2.status = "pending";
          thenableState2.then(
            function(fulfilledValue) {
              if ("pending" === thenable.status) {
                var fulfilledThenable = thenable;
                fulfilledThenable.status = "fulfilled";
                fulfilledThenable.value = fulfilledValue;
              }
            },
            function(error) {
              if ("pending" === thenable.status) {
                var rejectedThenable = thenable;
                rejectedThenable.status = "rejected";
                rejectedThenable.reason = error;
              }
            }
          );
        }
        switch (thenable.status) {
          case "fulfilled":
            return thenable.value;
          case "rejected":
            throw thenableState2 = thenable.reason, checkIfUseWrappedInAsyncCatch(thenableState2), thenableState2;
        }
        suspendedThenable = thenable;
        throw SuspenseException;
    }
  }
  function resolveLazy(lazyType) {
    try {
      var init = lazyType._init;
      return init(lazyType._payload);
    } catch (x) {
      if (null !== x && "object" === typeof x && "function" === typeof x.then)
        throw suspendedThenable = x, SuspenseException;
      throw x;
    }
  }
  var suspendedThenable = null;
  function getSuspendedThenable() {
    if (null === suspendedThenable) throw Error(formatProdErrorMessage(459));
    var thenable = suspendedThenable;
    suspendedThenable = null;
    return thenable;
  }
  function checkIfUseWrappedInAsyncCatch(rejectedReason) {
    if (rejectedReason === SuspenseException || rejectedReason === SuspenseActionException)
      throw Error(formatProdErrorMessage(483));
  }
  var thenableState$1 = null, thenableIndexCounter$1 = 0;
  function unwrapThenable(thenable) {
    var index2 = thenableIndexCounter$1;
    thenableIndexCounter$1 += 1;
    null === thenableState$1 && (thenableState$1 = []);
    return trackUsedThenable(thenableState$1, thenable, index2);
  }
  function coerceRef(workInProgress2, element) {
    element = element.props.ref;
    workInProgress2.ref = void 0 !== element ? element : null;
  }
  function throwOnInvalidObjectTypeImpl(returnFiber, newChild) {
    if (newChild.$$typeof === REACT_LEGACY_ELEMENT_TYPE)
      throw Error(formatProdErrorMessage(525));
    returnFiber = Object.prototype.toString.call(newChild);
    throw Error(
      formatProdErrorMessage(
        31,
        "[object Object]" === returnFiber ? "object with keys {" + Object.keys(newChild).join(", ") + "}" : returnFiber
      )
    );
  }
  function createChildReconciler(shouldTrackSideEffects) {
    function deleteChild(returnFiber, childToDelete) {
      if (shouldTrackSideEffects) {
        var deletions = returnFiber.deletions;
        null === deletions ? (returnFiber.deletions = [childToDelete], returnFiber.flags |= 16) : deletions.push(childToDelete);
      }
    }
    function deleteRemainingChildren(returnFiber, currentFirstChild) {
      if (!shouldTrackSideEffects) return null;
      for (; null !== currentFirstChild; )
        deleteChild(returnFiber, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
      return null;
    }
    function mapRemainingChildren(currentFirstChild) {
      for (var existingChildren = /* @__PURE__ */ new Map(); null !== currentFirstChild; )
        null !== currentFirstChild.key ? existingChildren.set(currentFirstChild.key, currentFirstChild) : existingChildren.set(currentFirstChild.index, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
      return existingChildren;
    }
    function useFiber(fiber, pendingProps) {
      fiber = createWorkInProgress(fiber, pendingProps);
      fiber.index = 0;
      fiber.sibling = null;
      return fiber;
    }
    function placeChild(newFiber, lastPlacedIndex, newIndex) {
      newFiber.index = newIndex;
      if (!shouldTrackSideEffects)
        return newFiber.flags |= 1048576, lastPlacedIndex;
      newIndex = newFiber.alternate;
      if (null !== newIndex)
        return newIndex = newIndex.index, newIndex < lastPlacedIndex ? (newFiber.flags |= 67108866, lastPlacedIndex) : newIndex;
      newFiber.flags |= 67108866;
      return lastPlacedIndex;
    }
    function placeSingleChild(newFiber) {
      shouldTrackSideEffects && null === newFiber.alternate && (newFiber.flags |= 67108866);
      return newFiber;
    }
    function updateTextNode(returnFiber, current, textContent, lanes) {
      if (null === current || 6 !== current.tag)
        return current = createFiberFromText(textContent, returnFiber.mode, lanes), current.return = returnFiber, current;
      current = useFiber(current, textContent);
      current.return = returnFiber;
      return current;
    }
    function updateElement(returnFiber, current, element, lanes) {
      var elementType = element.type;
      if (elementType === REACT_FRAGMENT_TYPE)
        return updateFragment(
          returnFiber,
          current,
          element.props.children,
          lanes,
          element.key
        );
      if (null !== current && (current.elementType === elementType || "object" === typeof elementType && null !== elementType && elementType.$$typeof === REACT_LAZY_TYPE && resolveLazy(elementType) === current.type))
        return current = useFiber(current, element.props), coerceRef(current, element), current.return = returnFiber, current;
      current = createFiberFromTypeAndProps(
        element.type,
        element.key,
        element.props,
        null,
        returnFiber.mode,
        lanes
      );
      coerceRef(current, element);
      current.return = returnFiber;
      return current;
    }
    function updatePortal(returnFiber, current, portal, lanes) {
      if (null === current || 4 !== current.tag || current.stateNode.containerInfo !== portal.containerInfo || current.stateNode.implementation !== portal.implementation)
        return current = createFiberFromPortal(portal, returnFiber.mode, lanes), current.return = returnFiber, current;
      current = useFiber(current, portal.children || []);
      current.return = returnFiber;
      return current;
    }
    function updateFragment(returnFiber, current, fragment, lanes, key) {
      if (null === current || 7 !== current.tag)
        return current = createFiberFromFragment(
          fragment,
          returnFiber.mode,
          lanes,
          key
        ), current.return = returnFiber, current;
      current = useFiber(current, fragment);
      current.return = returnFiber;
      return current;
    }
    function createChild(returnFiber, newChild, lanes) {
      if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild)
        return newChild = createFiberFromText(
          "" + newChild,
          returnFiber.mode,
          lanes
        ), newChild.return = returnFiber, newChild;
      if ("object" === typeof newChild && null !== newChild) {
        switch (newChild.$$typeof) {
          case REACT_ELEMENT_TYPE:
            return lanes = createFiberFromTypeAndProps(
              newChild.type,
              newChild.key,
              newChild.props,
              null,
              returnFiber.mode,
              lanes
            ), coerceRef(lanes, newChild), lanes.return = returnFiber, lanes;
          case REACT_PORTAL_TYPE:
            return newChild = createFiberFromPortal(
              newChild,
              returnFiber.mode,
              lanes
            ), newChild.return = returnFiber, newChild;
          case REACT_LAZY_TYPE:
            return newChild = resolveLazy(newChild), createChild(returnFiber, newChild, lanes);
        }
        if (isArrayImpl(newChild) || getIteratorFn(newChild))
          return newChild = createFiberFromFragment(
            newChild,
            returnFiber.mode,
            lanes,
            null
          ), newChild.return = returnFiber, newChild;
        if ("function" === typeof newChild.then)
          return createChild(returnFiber, unwrapThenable(newChild), lanes);
        if (newChild.$$typeof === REACT_CONTEXT_TYPE)
          return createChild(
            returnFiber,
            readContextDuringReconciliation(returnFiber, newChild),
            lanes
          );
        throwOnInvalidObjectTypeImpl(returnFiber, newChild);
      }
      return null;
    }
    function updateSlot(returnFiber, oldFiber, newChild, lanes) {
      var key = null !== oldFiber ? oldFiber.key : null;
      if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild)
        return null !== key ? null : updateTextNode(returnFiber, oldFiber, "" + newChild, lanes);
      if ("object" === typeof newChild && null !== newChild) {
        switch (newChild.$$typeof) {
          case REACT_ELEMENT_TYPE:
            return newChild.key === key ? updateElement(returnFiber, oldFiber, newChild, lanes) : null;
          case REACT_PORTAL_TYPE:
            return newChild.key === key ? updatePortal(returnFiber, oldFiber, newChild, lanes) : null;
          case REACT_LAZY_TYPE:
            return newChild = resolveLazy(newChild), updateSlot(returnFiber, oldFiber, newChild, lanes);
        }
        if (isArrayImpl(newChild) || getIteratorFn(newChild))
          return null !== key ? null : updateFragment(returnFiber, oldFiber, newChild, lanes, null);
        if ("function" === typeof newChild.then)
          return updateSlot(
            returnFiber,
            oldFiber,
            unwrapThenable(newChild),
            lanes
          );
        if (newChild.$$typeof === REACT_CONTEXT_TYPE)
          return updateSlot(
            returnFiber,
            oldFiber,
            readContextDuringReconciliation(returnFiber, newChild),
            lanes
          );
        throwOnInvalidObjectTypeImpl(returnFiber, newChild);
      }
      return null;
    }
    function updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes) {
      if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild)
        return existingChildren = existingChildren.get(newIdx) || null, updateTextNode(returnFiber, existingChildren, "" + newChild, lanes);
      if ("object" === typeof newChild && null !== newChild) {
        switch (newChild.$$typeof) {
          case REACT_ELEMENT_TYPE:
            return existingChildren = existingChildren.get(
              null === newChild.key ? newIdx : newChild.key
            ) || null, updateElement(returnFiber, existingChildren, newChild, lanes);
          case REACT_PORTAL_TYPE:
            return existingChildren = existingChildren.get(
              null === newChild.key ? newIdx : newChild.key
            ) || null, updatePortal(returnFiber, existingChildren, newChild, lanes);
          case REACT_LAZY_TYPE:
            return newChild = resolveLazy(newChild), updateFromMap(
              existingChildren,
              returnFiber,
              newIdx,
              newChild,
              lanes
            );
        }
        if (isArrayImpl(newChild) || getIteratorFn(newChild))
          return existingChildren = existingChildren.get(newIdx) || null, updateFragment(returnFiber, existingChildren, newChild, lanes, null);
        if ("function" === typeof newChild.then)
          return updateFromMap(
            existingChildren,
            returnFiber,
            newIdx,
            unwrapThenable(newChild),
            lanes
          );
        if (newChild.$$typeof === REACT_CONTEXT_TYPE)
          return updateFromMap(
            existingChildren,
            returnFiber,
            newIdx,
            readContextDuringReconciliation(returnFiber, newChild),
            lanes
          );
        throwOnInvalidObjectTypeImpl(returnFiber, newChild);
      }
      return null;
    }
    function reconcileChildrenArray(returnFiber, currentFirstChild, newChildren, lanes) {
      for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null; null !== oldFiber && newIdx < newChildren.length; newIdx++) {
        oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
        var newFiber = updateSlot(
          returnFiber,
          oldFiber,
          newChildren[newIdx],
          lanes
        );
        if (null === newFiber) {
          null === oldFiber && (oldFiber = nextOldFiber);
          break;
        }
        shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
        currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
        null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
        previousNewFiber = newFiber;
        oldFiber = nextOldFiber;
      }
      if (newIdx === newChildren.length)
        return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
      if (null === oldFiber) {
        for (; newIdx < newChildren.length; newIdx++)
          oldFiber = createChild(returnFiber, newChildren[newIdx], lanes), null !== oldFiber && (currentFirstChild = placeChild(
            oldFiber,
            currentFirstChild,
            newIdx
          ), null === previousNewFiber ? resultingFirstChild = oldFiber : previousNewFiber.sibling = oldFiber, previousNewFiber = oldFiber);
        isHydrating && pushTreeFork(returnFiber, newIdx);
        return resultingFirstChild;
      }
      for (oldFiber = mapRemainingChildren(oldFiber); newIdx < newChildren.length; newIdx++)
        nextOldFiber = updateFromMap(
          oldFiber,
          returnFiber,
          newIdx,
          newChildren[newIdx],
          lanes
        ), null !== nextOldFiber && (shouldTrackSideEffects && null !== nextOldFiber.alternate && oldFiber.delete(
          null === nextOldFiber.key ? newIdx : nextOldFiber.key
        ), currentFirstChild = placeChild(
          nextOldFiber,
          currentFirstChild,
          newIdx
        ), null === previousNewFiber ? resultingFirstChild = nextOldFiber : previousNewFiber.sibling = nextOldFiber, previousNewFiber = nextOldFiber);
      shouldTrackSideEffects && oldFiber.forEach(function(child) {
        return deleteChild(returnFiber, child);
      });
      isHydrating && pushTreeFork(returnFiber, newIdx);
      return resultingFirstChild;
    }
    function reconcileChildrenIterator(returnFiber, currentFirstChild, newChildren, lanes) {
      if (null == newChildren) throw Error(formatProdErrorMessage(151));
      for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null, step = newChildren.next(); null !== oldFiber && !step.done; newIdx++, step = newChildren.next()) {
        oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
        var newFiber = updateSlot(returnFiber, oldFiber, step.value, lanes);
        if (null === newFiber) {
          null === oldFiber && (oldFiber = nextOldFiber);
          break;
        }
        shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
        currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
        null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
        previousNewFiber = newFiber;
        oldFiber = nextOldFiber;
      }
      if (step.done)
        return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
      if (null === oldFiber) {
        for (; !step.done; newIdx++, step = newChildren.next())
          step = createChild(returnFiber, step.value, lanes), null !== step && (currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
        isHydrating && pushTreeFork(returnFiber, newIdx);
        return resultingFirstChild;
      }
      for (oldFiber = mapRemainingChildren(oldFiber); !step.done; newIdx++, step = newChildren.next())
        step = updateFromMap(oldFiber, returnFiber, newIdx, step.value, lanes), null !== step && (shouldTrackSideEffects && null !== step.alternate && oldFiber.delete(null === step.key ? newIdx : step.key), currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
      shouldTrackSideEffects && oldFiber.forEach(function(child) {
        return deleteChild(returnFiber, child);
      });
      isHydrating && pushTreeFork(returnFiber, newIdx);
      return resultingFirstChild;
    }
    function reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes) {
      "object" === typeof newChild && null !== newChild && newChild.type === REACT_FRAGMENT_TYPE && null === newChild.key && (newChild = newChild.props.children);
      if ("object" === typeof newChild && null !== newChild) {
        switch (newChild.$$typeof) {
          case REACT_ELEMENT_TYPE:
            a: {
              for (var key = newChild.key; null !== currentFirstChild; ) {
                if (currentFirstChild.key === key) {
                  key = newChild.type;
                  if (key === REACT_FRAGMENT_TYPE) {
                    if (7 === currentFirstChild.tag) {
                      deleteRemainingChildren(
                        returnFiber,
                        currentFirstChild.sibling
                      );
                      lanes = useFiber(
                        currentFirstChild,
                        newChild.props.children
                      );
                      lanes.return = returnFiber;
                      returnFiber = lanes;
                      break a;
                    }
                  } else if (currentFirstChild.elementType === key || "object" === typeof key && null !== key && key.$$typeof === REACT_LAZY_TYPE && resolveLazy(key) === currentFirstChild.type) {
                    deleteRemainingChildren(
                      returnFiber,
                      currentFirstChild.sibling
                    );
                    lanes = useFiber(currentFirstChild, newChild.props);
                    coerceRef(lanes, newChild);
                    lanes.return = returnFiber;
                    returnFiber = lanes;
                    break a;
                  }
                  deleteRemainingChildren(returnFiber, currentFirstChild);
                  break;
                } else deleteChild(returnFiber, currentFirstChild);
                currentFirstChild = currentFirstChild.sibling;
              }
              newChild.type === REACT_FRAGMENT_TYPE ? (lanes = createFiberFromFragment(
                newChild.props.children,
                returnFiber.mode,
                lanes,
                newChild.key
              ), lanes.return = returnFiber, returnFiber = lanes) : (lanes = createFiberFromTypeAndProps(
                newChild.type,
                newChild.key,
                newChild.props,
                null,
                returnFiber.mode,
                lanes
              ), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes);
            }
            return placeSingleChild(returnFiber);
          case REACT_PORTAL_TYPE:
            a: {
              for (key = newChild.key; null !== currentFirstChild; ) {
                if (currentFirstChild.key === key)
                  if (4 === currentFirstChild.tag && currentFirstChild.stateNode.containerInfo === newChild.containerInfo && currentFirstChild.stateNode.implementation === newChild.implementation) {
                    deleteRemainingChildren(
                      returnFiber,
                      currentFirstChild.sibling
                    );
                    lanes = useFiber(currentFirstChild, newChild.children || []);
                    lanes.return = returnFiber;
                    returnFiber = lanes;
                    break a;
                  } else {
                    deleteRemainingChildren(returnFiber, currentFirstChild);
                    break;
                  }
                else deleteChild(returnFiber, currentFirstChild);
                currentFirstChild = currentFirstChild.sibling;
              }
              lanes = createFiberFromPortal(newChild, returnFiber.mode, lanes);
              lanes.return = returnFiber;
              returnFiber = lanes;
            }
            return placeSingleChild(returnFiber);
          case REACT_LAZY_TYPE:
            return newChild = resolveLazy(newChild), reconcileChildFibersImpl(
              returnFiber,
              currentFirstChild,
              newChild,
              lanes
            );
        }
        if (isArrayImpl(newChild))
          return reconcileChildrenArray(
            returnFiber,
            currentFirstChild,
            newChild,
            lanes
          );
        if (getIteratorFn(newChild)) {
          key = getIteratorFn(newChild);
          if ("function" !== typeof key) throw Error(formatProdErrorMessage(150));
          newChild = key.call(newChild);
          return reconcileChildrenIterator(
            returnFiber,
            currentFirstChild,
            newChild,
            lanes
          );
        }
        if ("function" === typeof newChild.then)
          return reconcileChildFibersImpl(
            returnFiber,
            currentFirstChild,
            unwrapThenable(newChild),
            lanes
          );
        if (newChild.$$typeof === REACT_CONTEXT_TYPE)
          return reconcileChildFibersImpl(
            returnFiber,
            currentFirstChild,
            readContextDuringReconciliation(returnFiber, newChild),
            lanes
          );
        throwOnInvalidObjectTypeImpl(returnFiber, newChild);
      }
      return "string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild ? (newChild = "" + newChild, null !== currentFirstChild && 6 === currentFirstChild.tag ? (deleteRemainingChildren(returnFiber, currentFirstChild.sibling), lanes = useFiber(currentFirstChild, newChild), lanes.return = returnFiber, returnFiber = lanes) : (deleteRemainingChildren(returnFiber, currentFirstChild), lanes = createFiberFromText(newChild, returnFiber.mode, lanes), lanes.return = returnFiber, returnFiber = lanes), placeSingleChild(returnFiber)) : deleteRemainingChildren(returnFiber, currentFirstChild);
    }
    return function(returnFiber, currentFirstChild, newChild, lanes) {
      try {
        thenableIndexCounter$1 = 0;
        var firstChildFiber = reconcileChildFibersImpl(
          returnFiber,
          currentFirstChild,
          newChild,
          lanes
        );
        thenableState$1 = null;
        return firstChildFiber;
      } catch (x) {
        if (x === SuspenseException || x === SuspenseActionException) throw x;
        var fiber = createFiberImplClass(29, x, null, returnFiber.mode);
        fiber.lanes = lanes;
        fiber.return = returnFiber;
        return fiber;
      } finally {
      }
    };
  }
  var reconcileChildFibers = createChildReconciler(true), mountChildFibers = createChildReconciler(false), hasForceUpdate = false;
  function initializeUpdateQueue(fiber) {
    fiber.updateQueue = {
      baseState: fiber.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function cloneUpdateQueue(current, workInProgress2) {
    current = current.updateQueue;
    workInProgress2.updateQueue === current && (workInProgress2.updateQueue = {
      baseState: current.baseState,
      firstBaseUpdate: current.firstBaseUpdate,
      lastBaseUpdate: current.lastBaseUpdate,
      shared: current.shared,
      callbacks: null
    });
  }
  function createUpdate(lane) {
    return { lane, tag: 0, payload: null, callback: null, next: null };
  }
  function enqueueUpdate(fiber, update, lane) {
    var updateQueue = fiber.updateQueue;
    if (null === updateQueue) return null;
    updateQueue = updateQueue.shared;
    if (0 !== (executionContext & 2)) {
      var pending = updateQueue.pending;
      null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
      updateQueue.pending = update;
      update = getRootForUpdatedFiber(fiber);
      markUpdateLaneFromFiberToRoot(fiber, null, lane);
      return update;
    }
    enqueueUpdate$1(fiber, updateQueue, update, lane);
    return getRootForUpdatedFiber(fiber);
  }
  function entangleTransitions(root2, fiber, lane) {
    fiber = fiber.updateQueue;
    if (null !== fiber && (fiber = fiber.shared, 0 !== (lane & 4194048))) {
      var queueLanes = fiber.lanes;
      queueLanes &= root2.pendingLanes;
      lane |= queueLanes;
      fiber.lanes = lane;
      markRootEntangled(root2, lane);
    }
  }
  function enqueueCapturedUpdate(workInProgress2, capturedUpdate) {
    var queue = workInProgress2.updateQueue, current = workInProgress2.alternate;
    if (null !== current && (current = current.updateQueue, queue === current)) {
      var newFirst = null, newLast = null;
      queue = queue.firstBaseUpdate;
      if (null !== queue) {
        do {
          var clone = {
            lane: queue.lane,
            tag: queue.tag,
            payload: queue.payload,
            callback: null,
            next: null
          };
          null === newLast ? newFirst = newLast = clone : newLast = newLast.next = clone;
          queue = queue.next;
        } while (null !== queue);
        null === newLast ? newFirst = newLast = capturedUpdate : newLast = newLast.next = capturedUpdate;
      } else newFirst = newLast = capturedUpdate;
      queue = {
        baseState: current.baseState,
        firstBaseUpdate: newFirst,
        lastBaseUpdate: newLast,
        shared: current.shared,
        callbacks: current.callbacks
      };
      workInProgress2.updateQueue = queue;
      return;
    }
    workInProgress2 = queue.lastBaseUpdate;
    null === workInProgress2 ? queue.firstBaseUpdate = capturedUpdate : workInProgress2.next = capturedUpdate;
    queue.lastBaseUpdate = capturedUpdate;
  }
  var didReadFromEntangledAsyncAction = false;
  function suspendIfUpdateReadFromEntangledAsyncAction() {
    if (didReadFromEntangledAsyncAction) {
      var entangledActionThenable = currentEntangledActionThenable;
      if (null !== entangledActionThenable) throw entangledActionThenable;
    }
  }
  function processUpdateQueue(workInProgress$jscomp$0, props, instance$jscomp$0, renderLanes2) {
    didReadFromEntangledAsyncAction = false;
    var queue = workInProgress$jscomp$0.updateQueue;
    hasForceUpdate = false;
    var firstBaseUpdate = queue.firstBaseUpdate, lastBaseUpdate = queue.lastBaseUpdate, pendingQueue = queue.shared.pending;
    if (null !== pendingQueue) {
      queue.shared.pending = null;
      var lastPendingUpdate = pendingQueue, firstPendingUpdate = lastPendingUpdate.next;
      lastPendingUpdate.next = null;
      null === lastBaseUpdate ? firstBaseUpdate = firstPendingUpdate : lastBaseUpdate.next = firstPendingUpdate;
      lastBaseUpdate = lastPendingUpdate;
      var current = workInProgress$jscomp$0.alternate;
      null !== current && (current = current.updateQueue, pendingQueue = current.lastBaseUpdate, pendingQueue !== lastBaseUpdate && (null === pendingQueue ? current.firstBaseUpdate = firstPendingUpdate : pendingQueue.next = firstPendingUpdate, current.lastBaseUpdate = lastPendingUpdate));
    }
    if (null !== firstBaseUpdate) {
      var newState = queue.baseState;
      lastBaseUpdate = 0;
      current = firstPendingUpdate = lastPendingUpdate = null;
      pendingQueue = firstBaseUpdate;
      do {
        var updateLane = pendingQueue.lane & -536870913, isHiddenUpdate = updateLane !== pendingQueue.lane;
        if (isHiddenUpdate ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes2 & updateLane) === updateLane) {
          0 !== updateLane && updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction = true);
          null !== current && (current = current.next = {
            lane: 0,
            tag: pendingQueue.tag,
            payload: pendingQueue.payload,
            callback: null,
            next: null
          });
          a: {
            var workInProgress2 = workInProgress$jscomp$0, update = pendingQueue;
            updateLane = props;
            var instance = instance$jscomp$0;
            switch (update.tag) {
              case 1:
                workInProgress2 = update.payload;
                if ("function" === typeof workInProgress2) {
                  newState = workInProgress2.call(instance, newState, updateLane);
                  break a;
                }
                newState = workInProgress2;
                break a;
              case 3:
                workInProgress2.flags = workInProgress2.flags & -65537 | 128;
              case 0:
                workInProgress2 = update.payload;
                updateLane = "function" === typeof workInProgress2 ? workInProgress2.call(instance, newState, updateLane) : workInProgress2;
                if (null === updateLane || void 0 === updateLane) break a;
                newState = assign({}, newState, updateLane);
                break a;
              case 2:
                hasForceUpdate = true;
            }
          }
          updateLane = pendingQueue.callback;
          null !== updateLane && (workInProgress$jscomp$0.flags |= 64, isHiddenUpdate && (workInProgress$jscomp$0.flags |= 8192), isHiddenUpdate = queue.callbacks, null === isHiddenUpdate ? queue.callbacks = [updateLane] : isHiddenUpdate.push(updateLane));
        } else
          isHiddenUpdate = {
            lane: updateLane,
            tag: pendingQueue.tag,
            payload: pendingQueue.payload,
            callback: pendingQueue.callback,
            next: null
          }, null === current ? (firstPendingUpdate = current = isHiddenUpdate, lastPendingUpdate = newState) : current = current.next = isHiddenUpdate, lastBaseUpdate |= updateLane;
        pendingQueue = pendingQueue.next;
        if (null === pendingQueue)
          if (pendingQueue = queue.shared.pending, null === pendingQueue)
            break;
          else
            isHiddenUpdate = pendingQueue, pendingQueue = isHiddenUpdate.next, isHiddenUpdate.next = null, queue.lastBaseUpdate = isHiddenUpdate, queue.shared.pending = null;
      } while (1);
      null === current && (lastPendingUpdate = newState);
      queue.baseState = lastPendingUpdate;
      queue.firstBaseUpdate = firstPendingUpdate;
      queue.lastBaseUpdate = current;
      null === firstBaseUpdate && (queue.shared.lanes = 0);
      workInProgressRootSkippedLanes |= lastBaseUpdate;
      workInProgress$jscomp$0.lanes = lastBaseUpdate;
      workInProgress$jscomp$0.memoizedState = newState;
    }
  }
  function callCallback(callback, context) {
    if ("function" !== typeof callback)
      throw Error(formatProdErrorMessage(191, callback));
    callback.call(context);
  }
  function commitCallbacks(updateQueue, context) {
    var callbacks = updateQueue.callbacks;
    if (null !== callbacks)
      for (updateQueue.callbacks = null, updateQueue = 0; updateQueue < callbacks.length; updateQueue++)
        callCallback(callbacks[updateQueue], context);
  }
  var currentTreeHiddenStackCursor = createCursor(null), prevEntangledRenderLanesCursor = createCursor(0);
  function pushHiddenContext(fiber, context) {
    fiber = entangledRenderLanes;
    push(prevEntangledRenderLanesCursor, fiber);
    push(currentTreeHiddenStackCursor, context);
    entangledRenderLanes = fiber | context.baseLanes;
  }
  function reuseHiddenContextOnStack() {
    push(prevEntangledRenderLanesCursor, entangledRenderLanes);
    push(currentTreeHiddenStackCursor, currentTreeHiddenStackCursor.current);
  }
  function popHiddenContext() {
    entangledRenderLanes = prevEntangledRenderLanesCursor.current;
    pop(currentTreeHiddenStackCursor);
    pop(prevEntangledRenderLanesCursor);
  }
  var suspenseHandlerStackCursor = createCursor(null), shellBoundary = null;
  function pushPrimaryTreeSuspenseHandler(handler) {
    var current = handler.alternate;
    push(suspenseStackCursor, suspenseStackCursor.current & 1);
    push(suspenseHandlerStackCursor, handler);
    null === shellBoundary && (null === current || null !== currentTreeHiddenStackCursor.current ? shellBoundary = handler : null !== current.memoizedState && (shellBoundary = handler));
  }
  function pushDehydratedActivitySuspenseHandler(fiber) {
    push(suspenseStackCursor, suspenseStackCursor.current);
    push(suspenseHandlerStackCursor, fiber);
    null === shellBoundary && (shellBoundary = fiber);
  }
  function pushOffscreenSuspenseHandler(fiber) {
    22 === fiber.tag ? (push(suspenseStackCursor, suspenseStackCursor.current), push(suspenseHandlerStackCursor, fiber), null === shellBoundary && (shellBoundary = fiber)) : reuseSuspenseHandlerOnStack();
  }
  function reuseSuspenseHandlerOnStack() {
    push(suspenseStackCursor, suspenseStackCursor.current);
    push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
  }
  function popSuspenseHandler(fiber) {
    pop(suspenseHandlerStackCursor);
    shellBoundary === fiber && (shellBoundary = null);
    pop(suspenseStackCursor);
  }
  var suspenseStackCursor = createCursor(0);
  function findFirstSuspended(row) {
    for (var node = row; null !== node; ) {
      if (13 === node.tag) {
        var state = node.memoizedState;
        if (null !== state && (state = state.dehydrated, null === state || isSuspenseInstancePending(state) || isSuspenseInstanceFallback(state)))
          return node;
      } else if (19 === node.tag && ("forwards" === node.memoizedProps.revealOrder || "backwards" === node.memoizedProps.revealOrder || "unstable_legacy-backwards" === node.memoizedProps.revealOrder || "together" === node.memoizedProps.revealOrder)) {
        if (0 !== (node.flags & 128)) return node;
      } else if (null !== node.child) {
        node.child.return = node;
        node = node.child;
        continue;
      }
      if (node === row) break;
      for (; null === node.sibling; ) {
        if (null === node.return || node.return === row) return null;
        node = node.return;
      }
      node.sibling.return = node.return;
      node = node.sibling;
    }
    return null;
  }
  var renderLanes = 0, currentlyRenderingFiber = null, currentHook = null, workInProgressHook = null, didScheduleRenderPhaseUpdate = false, didScheduleRenderPhaseUpdateDuringThisPass = false, shouldDoubleInvokeUserFnsInHooksDEV = false, localIdCounter = 0, thenableIndexCounter = 0, thenableState = null, globalClientIdCounter = 0;
  function throwInvalidHookError() {
    throw Error(formatProdErrorMessage(321));
  }
  function areHookInputsEqual(nextDeps, prevDeps) {
    if (null === prevDeps) return false;
    for (var i = 0; i < prevDeps.length && i < nextDeps.length; i++)
      if (!objectIs(nextDeps[i], prevDeps[i])) return false;
    return true;
  }
  function renderWithHooks(current, workInProgress2, Component, props, secondArg, nextRenderLanes) {
    renderLanes = nextRenderLanes;
    currentlyRenderingFiber = workInProgress2;
    workInProgress2.memoizedState = null;
    workInProgress2.updateQueue = null;
    workInProgress2.lanes = 0;
    ReactSharedInternals.H = null === current || null === current.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate;
    shouldDoubleInvokeUserFnsInHooksDEV = false;
    nextRenderLanes = Component(props, secondArg);
    shouldDoubleInvokeUserFnsInHooksDEV = false;
    didScheduleRenderPhaseUpdateDuringThisPass && (nextRenderLanes = renderWithHooksAgain(
      workInProgress2,
      Component,
      props,
      secondArg
    ));
    finishRenderingHooks(current);
    return nextRenderLanes;
  }
  function finishRenderingHooks(current) {
    ReactSharedInternals.H = ContextOnlyDispatcher;
    var didRenderTooFewHooks = null !== currentHook && null !== currentHook.next;
    renderLanes = 0;
    workInProgressHook = currentHook = currentlyRenderingFiber = null;
    didScheduleRenderPhaseUpdate = false;
    thenableIndexCounter = 0;
    thenableState = null;
    if (didRenderTooFewHooks) throw Error(formatProdErrorMessage(300));
    null === current || didReceiveUpdate || (current = current.dependencies, null !== current && checkIfContextChanged(current) && (didReceiveUpdate = true));
  }
  function renderWithHooksAgain(workInProgress2, Component, props, secondArg) {
    currentlyRenderingFiber = workInProgress2;
    var numberOfReRenders = 0;
    do {
      didScheduleRenderPhaseUpdateDuringThisPass && (thenableState = null);
      thenableIndexCounter = 0;
      didScheduleRenderPhaseUpdateDuringThisPass = false;
      if (25 <= numberOfReRenders) throw Error(formatProdErrorMessage(301));
      numberOfReRenders += 1;
      workInProgressHook = currentHook = null;
      if (null != workInProgress2.updateQueue) {
        var children = workInProgress2.updateQueue;
        children.lastEffect = null;
        children.events = null;
        children.stores = null;
        null != children.memoCache && (children.memoCache.index = 0);
      }
      ReactSharedInternals.H = HooksDispatcherOnRerender;
      children = Component(props, secondArg);
    } while (didScheduleRenderPhaseUpdateDuringThisPass);
    return children;
  }
  function TransitionAwareHostComponent() {
    var dispatcher = ReactSharedInternals.H, maybeThenable = dispatcher.useState()[0];
    maybeThenable = "function" === typeof maybeThenable.then ? useThenable(maybeThenable) : maybeThenable;
    dispatcher = dispatcher.useState()[0];
    (null !== currentHook ? currentHook.memoizedState : null) !== dispatcher && (currentlyRenderingFiber.flags |= 1024);
    return maybeThenable;
  }
  function checkDidRenderIdHook() {
    var didRenderIdHook = 0 !== localIdCounter;
    localIdCounter = 0;
    return didRenderIdHook;
  }
  function bailoutHooks(current, workInProgress2, lanes) {
    workInProgress2.updateQueue = current.updateQueue;
    workInProgress2.flags &= -2053;
    current.lanes &= ~lanes;
  }
  function resetHooksOnUnwind(workInProgress2) {
    if (didScheduleRenderPhaseUpdate) {
      for (workInProgress2 = workInProgress2.memoizedState; null !== workInProgress2; ) {
        var queue = workInProgress2.queue;
        null !== queue && (queue.pending = null);
        workInProgress2 = workInProgress2.next;
      }
      didScheduleRenderPhaseUpdate = false;
    }
    renderLanes = 0;
    workInProgressHook = currentHook = currentlyRenderingFiber = null;
    didScheduleRenderPhaseUpdateDuringThisPass = false;
    thenableIndexCounter = localIdCounter = 0;
    thenableState = null;
  }
  function mountWorkInProgressHook() {
    var hook = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = hook : workInProgressHook = workInProgressHook.next = hook;
    return workInProgressHook;
  }
  function updateWorkInProgressHook() {
    if (null === currentHook) {
      var nextCurrentHook = currentlyRenderingFiber.alternate;
      nextCurrentHook = null !== nextCurrentHook ? nextCurrentHook.memoizedState : null;
    } else nextCurrentHook = currentHook.next;
    var nextWorkInProgressHook = null === workInProgressHook ? currentlyRenderingFiber.memoizedState : workInProgressHook.next;
    if (null !== nextWorkInProgressHook)
      workInProgressHook = nextWorkInProgressHook, currentHook = nextCurrentHook;
    else {
      if (null === nextCurrentHook) {
        if (null === currentlyRenderingFiber.alternate)
          throw Error(formatProdErrorMessage(467));
        throw Error(formatProdErrorMessage(310));
      }
      currentHook = nextCurrentHook;
      nextCurrentHook = {
        memoizedState: currentHook.memoizedState,
        baseState: currentHook.baseState,
        baseQueue: currentHook.baseQueue,
        queue: currentHook.queue,
        next: null
      };
      null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = nextCurrentHook : workInProgressHook = workInProgressHook.next = nextCurrentHook;
    }
    return workInProgressHook;
  }
  function createFunctionComponentUpdateQueue() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function useThenable(thenable) {
    var index2 = thenableIndexCounter;
    thenableIndexCounter += 1;
    null === thenableState && (thenableState = []);
    thenable = trackUsedThenable(thenableState, thenable, index2);
    index2 = currentlyRenderingFiber;
    null === (null === workInProgressHook ? index2.memoizedState : workInProgressHook.next) && (index2 = index2.alternate, ReactSharedInternals.H = null === index2 || null === index2.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate);
    return thenable;
  }
  function use(usable) {
    if (null !== usable && "object" === typeof usable) {
      if ("function" === typeof usable.then) return useThenable(usable);
      if (usable.$$typeof === REACT_CONTEXT_TYPE) return readContext(usable);
    }
    throw Error(formatProdErrorMessage(438, String(usable)));
  }
  function useMemoCache(size) {
    var memoCache = null, updateQueue = currentlyRenderingFiber.updateQueue;
    null !== updateQueue && (memoCache = updateQueue.memoCache);
    if (null == memoCache) {
      var current = currentlyRenderingFiber.alternate;
      null !== current && (current = current.updateQueue, null !== current && (current = current.memoCache, null != current && (memoCache = {
        data: current.data.map(function(array) {
          return array.slice();
        }),
        index: 0
      })));
    }
    null == memoCache && (memoCache = { data: [], index: 0 });
    null === updateQueue && (updateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = updateQueue);
    updateQueue.memoCache = memoCache;
    updateQueue = memoCache.data[memoCache.index];
    if (void 0 === updateQueue)
      for (updateQueue = memoCache.data[memoCache.index] = Array(size), current = 0; current < size; current++)
        updateQueue[current] = REACT_MEMO_CACHE_SENTINEL;
    memoCache.index++;
    return updateQueue;
  }
  function basicStateReducer(state, action) {
    return "function" === typeof action ? action(state) : action;
  }
  function updateReducer(reducer2) {
    var hook = updateWorkInProgressHook();
    return updateReducerImpl(hook, currentHook, reducer2);
  }
  function updateReducerImpl(hook, current, reducer2) {
    var queue = hook.queue;
    if (null === queue) throw Error(formatProdErrorMessage(311));
    queue.lastRenderedReducer = reducer2;
    var baseQueue = hook.baseQueue, pendingQueue = queue.pending;
    if (null !== pendingQueue) {
      if (null !== baseQueue) {
        var baseFirst = baseQueue.next;
        baseQueue.next = pendingQueue.next;
        pendingQueue.next = baseFirst;
      }
      current.baseQueue = baseQueue = pendingQueue;
      queue.pending = null;
    }
    pendingQueue = hook.baseState;
    if (null === baseQueue) hook.memoizedState = pendingQueue;
    else {
      current = baseQueue.next;
      var newBaseQueueFirst = baseFirst = null, newBaseQueueLast = null, update = current, didReadFromEntangledAsyncAction$60 = false;
      do {
        var updateLane = update.lane & -536870913;
        if (updateLane !== update.lane ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
          var revertLane = update.revertLane;
          if (0 === revertLane)
            null !== newBaseQueueLast && (newBaseQueueLast = newBaseQueueLast.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: update.action,
              hasEagerState: update.hasEagerState,
              eagerState: update.eagerState,
              next: null
            }), updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction$60 = true);
          else if ((renderLanes & revertLane) === revertLane) {
            update = update.next;
            revertLane === currentEntangledLane && (didReadFromEntangledAsyncAction$60 = true);
            continue;
          } else
            updateLane = {
              lane: 0,
              revertLane: update.revertLane,
              gesture: null,
              action: update.action,
              hasEagerState: update.hasEagerState,
              eagerState: update.eagerState,
              next: null
            }, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = updateLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = updateLane, currentlyRenderingFiber.lanes |= revertLane, workInProgressRootSkippedLanes |= revertLane;
          updateLane = update.action;
          shouldDoubleInvokeUserFnsInHooksDEV && reducer2(pendingQueue, updateLane);
          pendingQueue = update.hasEagerState ? update.eagerState : reducer2(pendingQueue, updateLane);
        } else
          revertLane = {
            lane: updateLane,
            revertLane: update.revertLane,
            gesture: update.gesture,
            action: update.action,
            hasEagerState: update.hasEagerState,
            eagerState: update.eagerState,
            next: null
          }, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = revertLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = revertLane, currentlyRenderingFiber.lanes |= updateLane, workInProgressRootSkippedLanes |= updateLane;
        update = update.next;
      } while (null !== update && update !== current);
      null === newBaseQueueLast ? baseFirst = pendingQueue : newBaseQueueLast.next = newBaseQueueFirst;
      if (!objectIs(pendingQueue, hook.memoizedState) && (didReceiveUpdate = true, didReadFromEntangledAsyncAction$60 && (reducer2 = currentEntangledActionThenable, null !== reducer2)))
        throw reducer2;
      hook.memoizedState = pendingQueue;
      hook.baseState = baseFirst;
      hook.baseQueue = newBaseQueueLast;
      queue.lastRenderedState = pendingQueue;
    }
    null === baseQueue && (queue.lanes = 0);
    return [hook.memoizedState, queue.dispatch];
  }
  function rerenderReducer(reducer2) {
    var hook = updateWorkInProgressHook(), queue = hook.queue;
    if (null === queue) throw Error(formatProdErrorMessage(311));
    queue.lastRenderedReducer = reducer2;
    var dispatch = queue.dispatch, lastRenderPhaseUpdate = queue.pending, newState = hook.memoizedState;
    if (null !== lastRenderPhaseUpdate) {
      queue.pending = null;
      var update = lastRenderPhaseUpdate = lastRenderPhaseUpdate.next;
      do
        newState = reducer2(newState, update.action), update = update.next;
      while (update !== lastRenderPhaseUpdate);
      objectIs(newState, hook.memoizedState) || (didReceiveUpdate = true);
      hook.memoizedState = newState;
      null === hook.baseQueue && (hook.baseState = newState);
      queue.lastRenderedState = newState;
    }
    return [newState, dispatch];
  }
  function updateSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) {
    var fiber = currentlyRenderingFiber, hook = updateWorkInProgressHook(), isHydrating$jscomp$0 = isHydrating;
    if (isHydrating$jscomp$0) {
      if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
      getServerSnapshot = getServerSnapshot();
    } else getServerSnapshot = getSnapshot();
    var snapshotChanged = !objectIs(
      (currentHook || hook).memoizedState,
      getServerSnapshot
    );
    snapshotChanged && (hook.memoizedState = getServerSnapshot, didReceiveUpdate = true);
    hook = hook.queue;
    updateEffect(subscribeToStore.bind(null, fiber, hook, subscribe), [
      subscribe
    ]);
    if (hook.getSnapshot !== getSnapshot || snapshotChanged || null !== workInProgressHook && workInProgressHook.memoizedState.tag & 1) {
      fiber.flags |= 2048;
      pushSimpleEffect(
        9,
        { destroy: void 0 },
        updateStoreInstance.bind(
          null,
          fiber,
          hook,
          getServerSnapshot,
          getSnapshot
        ),
        null
      );
      if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
      isHydrating$jscomp$0 || 0 !== (renderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
    }
    return getServerSnapshot;
  }
  function pushStoreConsistencyCheck(fiber, getSnapshot, renderedSnapshot) {
    fiber.flags |= 16384;
    fiber = { getSnapshot, value: renderedSnapshot };
    getSnapshot = currentlyRenderingFiber.updateQueue;
    null === getSnapshot ? (getSnapshot = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = getSnapshot, getSnapshot.stores = [fiber]) : (renderedSnapshot = getSnapshot.stores, null === renderedSnapshot ? getSnapshot.stores = [fiber] : renderedSnapshot.push(fiber));
  }
  function updateStoreInstance(fiber, inst, nextSnapshot, getSnapshot) {
    inst.value = nextSnapshot;
    inst.getSnapshot = getSnapshot;
    checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
  }
  function subscribeToStore(fiber, inst, subscribe) {
    return subscribe(function() {
      checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
    });
  }
  function checkIfSnapshotChanged(inst) {
    var latestGetSnapshot = inst.getSnapshot;
    inst = inst.value;
    try {
      var nextValue = latestGetSnapshot();
      return !objectIs(inst, nextValue);
    } catch (error) {
      return true;
    }
  }
  function forceStoreRerender(fiber) {
    var root2 = enqueueConcurrentRenderForLane(fiber, 2);
    null !== root2 && scheduleUpdateOnFiber(root2, fiber, 2);
  }
  function mountStateImpl(initialState) {
    var hook = mountWorkInProgressHook();
    if ("function" === typeof initialState) {
      var initialStateInitializer = initialState;
      initialState = initialStateInitializer();
      if (shouldDoubleInvokeUserFnsInHooksDEV) {
        setIsStrictModeForDevtools(true);
        try {
          initialStateInitializer();
        } finally {
          setIsStrictModeForDevtools(false);
        }
      }
    }
    hook.memoizedState = hook.baseState = initialState;
    hook.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: basicStateReducer,
      lastRenderedState: initialState
    };
    return hook;
  }
  function updateOptimisticImpl(hook, current, passthrough, reducer2) {
    hook.baseState = passthrough;
    return updateReducerImpl(
      hook,
      currentHook,
      "function" === typeof reducer2 ? reducer2 : basicStateReducer
    );
  }
  function dispatchActionState(fiber, actionQueue, setPendingState, setState, payload) {
    if (isRenderPhaseUpdate(fiber)) throw Error(formatProdErrorMessage(485));
    fiber = actionQueue.action;
    if (null !== fiber) {
      var actionNode = {
        payload,
        action: fiber,
        next: null,
        isTransition: true,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(listener) {
          actionNode.listeners.push(listener);
        }
      };
      null !== ReactSharedInternals.T ? setPendingState(true) : actionNode.isTransition = false;
      setState(actionNode);
      setPendingState = actionQueue.pending;
      null === setPendingState ? (actionNode.next = actionQueue.pending = actionNode, runActionStateAction(actionQueue, actionNode)) : (actionNode.next = setPendingState.next, actionQueue.pending = setPendingState.next = actionNode);
    }
  }
  function runActionStateAction(actionQueue, node) {
    var action = node.action, payload = node.payload, prevState = actionQueue.state;
    if (node.isTransition) {
      var prevTransition = ReactSharedInternals.T, currentTransition = {};
      ReactSharedInternals.T = currentTransition;
      try {
        var returnValue = action(prevState, payload), onStartTransitionFinish = ReactSharedInternals.S;
        null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
        handleActionReturnValue(actionQueue, node, returnValue);
      } catch (error) {
        onActionError(actionQueue, node, error);
      } finally {
        null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
      }
    } else
      try {
        prevTransition = action(prevState, payload), handleActionReturnValue(actionQueue, node, prevTransition);
      } catch (error$66) {
        onActionError(actionQueue, node, error$66);
      }
  }
  function handleActionReturnValue(actionQueue, node, returnValue) {
    null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then ? returnValue.then(
      function(nextState) {
        onActionSuccess(actionQueue, node, nextState);
      },
      function(error) {
        return onActionError(actionQueue, node, error);
      }
    ) : onActionSuccess(actionQueue, node, returnValue);
  }
  function onActionSuccess(actionQueue, actionNode, nextState) {
    actionNode.status = "fulfilled";
    actionNode.value = nextState;
    notifyActionListeners(actionNode);
    actionQueue.state = nextState;
    actionNode = actionQueue.pending;
    null !== actionNode && (nextState = actionNode.next, nextState === actionNode ? actionQueue.pending = null : (nextState = nextState.next, actionNode.next = nextState, runActionStateAction(actionQueue, nextState)));
  }
  function onActionError(actionQueue, actionNode, error) {
    var last = actionQueue.pending;
    actionQueue.pending = null;
    if (null !== last) {
      last = last.next;
      do
        actionNode.status = "rejected", actionNode.reason = error, notifyActionListeners(actionNode), actionNode = actionNode.next;
      while (actionNode !== last);
    }
    actionQueue.action = null;
  }
  function notifyActionListeners(actionNode) {
    actionNode = actionNode.listeners;
    for (var i = 0; i < actionNode.length; i++) (0, actionNode[i])();
  }
  function actionStateReducer(oldState, newState) {
    return newState;
  }
  function mountActionState(action, initialStateProp) {
    if (isHydrating) {
      var ssrFormState = workInProgressRoot.formState;
      if (null !== ssrFormState) {
        a: {
          var JSCompiler_inline_result = currentlyRenderingFiber;
          if (isHydrating) {
            if (nextHydratableInstance) {
              b: {
                var JSCompiler_inline_result$jscomp$0 = nextHydratableInstance;
                for (var inRootOrSingleton = rootOrSingletonContext; 8 !== JSCompiler_inline_result$jscomp$0.nodeType; ) {
                  if (!inRootOrSingleton) {
                    JSCompiler_inline_result$jscomp$0 = null;
                    break b;
                  }
                  JSCompiler_inline_result$jscomp$0 = getNextHydratable(
                    JSCompiler_inline_result$jscomp$0.nextSibling
                  );
                  if (null === JSCompiler_inline_result$jscomp$0) {
                    JSCompiler_inline_result$jscomp$0 = null;
                    break b;
                  }
                }
                inRootOrSingleton = JSCompiler_inline_result$jscomp$0.data;
                JSCompiler_inline_result$jscomp$0 = "F!" === inRootOrSingleton || "F" === inRootOrSingleton ? JSCompiler_inline_result$jscomp$0 : null;
              }
              if (JSCompiler_inline_result$jscomp$0) {
                nextHydratableInstance = getNextHydratable(
                  JSCompiler_inline_result$jscomp$0.nextSibling
                );
                JSCompiler_inline_result = "F!" === JSCompiler_inline_result$jscomp$0.data;
                break a;
              }
            }
            throwOnHydrationMismatch(JSCompiler_inline_result);
          }
          JSCompiler_inline_result = false;
        }
        JSCompiler_inline_result && (initialStateProp = ssrFormState[0]);
      }
    }
    ssrFormState = mountWorkInProgressHook();
    ssrFormState.memoizedState = ssrFormState.baseState = initialStateProp;
    JSCompiler_inline_result = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: actionStateReducer,
      lastRenderedState: initialStateProp
    };
    ssrFormState.queue = JSCompiler_inline_result;
    ssrFormState = dispatchSetState.bind(
      null,
      currentlyRenderingFiber,
      JSCompiler_inline_result
    );
    JSCompiler_inline_result.dispatch = ssrFormState;
    JSCompiler_inline_result = mountStateImpl(false);
    inRootOrSingleton = dispatchOptimisticSetState.bind(
      null,
      currentlyRenderingFiber,
      false,
      JSCompiler_inline_result.queue
    );
    JSCompiler_inline_result = mountWorkInProgressHook();
    JSCompiler_inline_result$jscomp$0 = {
      state: initialStateProp,
      dispatch: null,
      action,
      pending: null
    };
    JSCompiler_inline_result.queue = JSCompiler_inline_result$jscomp$0;
    ssrFormState = dispatchActionState.bind(
      null,
      currentlyRenderingFiber,
      JSCompiler_inline_result$jscomp$0,
      inRootOrSingleton,
      ssrFormState
    );
    JSCompiler_inline_result$jscomp$0.dispatch = ssrFormState;
    JSCompiler_inline_result.memoizedState = action;
    return [initialStateProp, ssrFormState, false];
  }
  function updateActionState(action) {
    var stateHook = updateWorkInProgressHook();
    return updateActionStateImpl(stateHook, currentHook, action);
  }
  function updateActionStateImpl(stateHook, currentStateHook, action) {
    currentStateHook = updateReducerImpl(
      stateHook,
      currentStateHook,
      actionStateReducer
    )[0];
    stateHook = updateReducer(basicStateReducer)[0];
    if ("object" === typeof currentStateHook && null !== currentStateHook && "function" === typeof currentStateHook.then)
      try {
        var state = useThenable(currentStateHook);
      } catch (x) {
        if (x === SuspenseException) throw SuspenseActionException;
        throw x;
      }
    else state = currentStateHook;
    currentStateHook = updateWorkInProgressHook();
    var actionQueue = currentStateHook.queue, dispatch = actionQueue.dispatch;
    action !== currentStateHook.memoizedState && (currentlyRenderingFiber.flags |= 2048, pushSimpleEffect(
      9,
      { destroy: void 0 },
      actionStateActionEffect.bind(null, actionQueue, action),
      null
    ));
    return [state, dispatch, stateHook];
  }
  function actionStateActionEffect(actionQueue, action) {
    actionQueue.action = action;
  }
  function rerenderActionState(action) {
    var stateHook = updateWorkInProgressHook(), currentStateHook = currentHook;
    if (null !== currentStateHook)
      return updateActionStateImpl(stateHook, currentStateHook, action);
    updateWorkInProgressHook();
    stateHook = stateHook.memoizedState;
    currentStateHook = updateWorkInProgressHook();
    var dispatch = currentStateHook.queue.dispatch;
    currentStateHook.memoizedState = action;
    return [stateHook, dispatch, false];
  }
  function pushSimpleEffect(tag, inst, create, deps) {
    tag = { tag, create, deps, inst, next: null };
    inst = currentlyRenderingFiber.updateQueue;
    null === inst && (inst = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = inst);
    create = inst.lastEffect;
    null === create ? inst.lastEffect = tag.next = tag : (deps = create.next, create.next = tag, tag.next = deps, inst.lastEffect = tag);
    return tag;
  }
  function updateRef() {
    return updateWorkInProgressHook().memoizedState;
  }
  function mountEffectImpl(fiberFlags, hookFlags, create, deps) {
    var hook = mountWorkInProgressHook();
    currentlyRenderingFiber.flags |= fiberFlags;
    hook.memoizedState = pushSimpleEffect(
      1 | hookFlags,
      { destroy: void 0 },
      create,
      void 0 === deps ? null : deps
    );
  }
  function updateEffectImpl(fiberFlags, hookFlags, create, deps) {
    var hook = updateWorkInProgressHook();
    deps = void 0 === deps ? null : deps;
    var inst = hook.memoizedState.inst;
    null !== currentHook && null !== deps && areHookInputsEqual(deps, currentHook.memoizedState.deps) ? hook.memoizedState = pushSimpleEffect(hookFlags, inst, create, deps) : (currentlyRenderingFiber.flags |= fiberFlags, hook.memoizedState = pushSimpleEffect(
      1 | hookFlags,
      inst,
      create,
      deps
    ));
  }
  function mountEffect(create, deps) {
    mountEffectImpl(8390656, 8, create, deps);
  }
  function updateEffect(create, deps) {
    updateEffectImpl(2048, 8, create, deps);
  }
  function useEffectEventImpl(payload) {
    currentlyRenderingFiber.flags |= 4;
    var componentUpdateQueue = currentlyRenderingFiber.updateQueue;
    if (null === componentUpdateQueue)
      componentUpdateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = componentUpdateQueue, componentUpdateQueue.events = [payload];
    else {
      var events2 = componentUpdateQueue.events;
      null === events2 ? componentUpdateQueue.events = [payload] : events2.push(payload);
    }
  }
  function updateEvent(callback) {
    var ref = updateWorkInProgressHook().memoizedState;
    useEffectEventImpl({ ref, nextImpl: callback });
    return function() {
      if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
      return ref.impl.apply(void 0, arguments);
    };
  }
  function updateInsertionEffect(create, deps) {
    return updateEffectImpl(4, 2, create, deps);
  }
  function updateLayoutEffect(create, deps) {
    return updateEffectImpl(4, 4, create, deps);
  }
  function imperativeHandleEffect(create, ref) {
    if ("function" === typeof ref) {
      create = create();
      var refCleanup = ref(create);
      return function() {
        "function" === typeof refCleanup ? refCleanup() : ref(null);
      };
    }
    if (null !== ref && void 0 !== ref)
      return create = create(), ref.current = create, function() {
        ref.current = null;
      };
  }
  function updateImperativeHandle(ref, create, deps) {
    deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
    updateEffectImpl(4, 4, imperativeHandleEffect.bind(null, create, ref), deps);
  }
  function mountDebugValue() {
  }
  function updateCallback(callback, deps) {
    var hook = updateWorkInProgressHook();
    deps = void 0 === deps ? null : deps;
    var prevState = hook.memoizedState;
    if (null !== deps && areHookInputsEqual(deps, prevState[1]))
      return prevState[0];
    hook.memoizedState = [callback, deps];
    return callback;
  }
  function updateMemo(nextCreate, deps) {
    var hook = updateWorkInProgressHook();
    deps = void 0 === deps ? null : deps;
    var prevState = hook.memoizedState;
    if (null !== deps && areHookInputsEqual(deps, prevState[1]))
      return prevState[0];
    prevState = nextCreate();
    if (shouldDoubleInvokeUserFnsInHooksDEV) {
      setIsStrictModeForDevtools(true);
      try {
        nextCreate();
      } finally {
        setIsStrictModeForDevtools(false);
      }
    }
    hook.memoizedState = [prevState, deps];
    return prevState;
  }
  function mountDeferredValueImpl(hook, value, initialValue) {
    if (void 0 === initialValue || 0 !== (renderLanes & 1073741824) && 0 === (workInProgressRootRenderLanes & 261930))
      return hook.memoizedState = value;
    hook.memoizedState = initialValue;
    hook = requestDeferredLane();
    currentlyRenderingFiber.lanes |= hook;
    workInProgressRootSkippedLanes |= hook;
    return initialValue;
  }
  function updateDeferredValueImpl(hook, prevValue, value, initialValue) {
    if (objectIs(value, prevValue)) return value;
    if (null !== currentTreeHiddenStackCursor.current)
      return hook = mountDeferredValueImpl(hook, value, initialValue), objectIs(hook, prevValue) || (didReceiveUpdate = true), hook;
    if (0 === (renderLanes & 42) || 0 !== (renderLanes & 1073741824) && 0 === (workInProgressRootRenderLanes & 261930))
      return didReceiveUpdate = true, hook.memoizedState = value;
    hook = requestDeferredLane();
    currentlyRenderingFiber.lanes |= hook;
    workInProgressRootSkippedLanes |= hook;
    return prevValue;
  }
  function startTransition(fiber, queue, pendingState, finishedState, callback) {
    var previousPriority = ReactDOMSharedInternals.p;
    ReactDOMSharedInternals.p = 0 !== previousPriority && 8 > previousPriority ? previousPriority : 8;
    var prevTransition = ReactSharedInternals.T, currentTransition = {};
    ReactSharedInternals.T = currentTransition;
    dispatchOptimisticSetState(fiber, false, queue, pendingState);
    try {
      var returnValue = callback(), onStartTransitionFinish = ReactSharedInternals.S;
      null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
      if (null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then) {
        var thenableForFinishedState = chainThenableValue(
          returnValue,
          finishedState
        );
        dispatchSetStateInternal(
          fiber,
          queue,
          thenableForFinishedState,
          requestUpdateLane(fiber)
        );
      } else
        dispatchSetStateInternal(
          fiber,
          queue,
          finishedState,
          requestUpdateLane(fiber)
        );
    } catch (error) {
      dispatchSetStateInternal(
        fiber,
        queue,
        { then: function() {
        }, status: "rejected", reason: error },
        requestUpdateLane()
      );
    } finally {
      ReactDOMSharedInternals.p = previousPriority, null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
    }
  }
  function noop2() {
  }
  function startHostTransition(formFiber, pendingState, action, formData) {
    if (5 !== formFiber.tag) throw Error(formatProdErrorMessage(476));
    var queue = ensureFormComponentIsStateful(formFiber).queue;
    startTransition(
      formFiber,
      queue,
      pendingState,
      sharedNotPendingObject,
      null === action ? noop2 : function() {
        requestFormReset$1(formFiber);
        return action(formData);
      }
    );
  }
  function ensureFormComponentIsStateful(formFiber) {
    var existingStateHook = formFiber.memoizedState;
    if (null !== existingStateHook) return existingStateHook;
    existingStateHook = {
      memoizedState: sharedNotPendingObject,
      baseState: sharedNotPendingObject,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: basicStateReducer,
        lastRenderedState: sharedNotPendingObject
      },
      next: null
    };
    var initialResetState = {};
    existingStateHook.next = {
      memoizedState: initialResetState,
      baseState: initialResetState,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: basicStateReducer,
        lastRenderedState: initialResetState
      },
      next: null
    };
    formFiber.memoizedState = existingStateHook;
    formFiber = formFiber.alternate;
    null !== formFiber && (formFiber.memoizedState = existingStateHook);
    return existingStateHook;
  }
  function requestFormReset$1(formFiber) {
    var stateHook = ensureFormComponentIsStateful(formFiber);
    null === stateHook.next && (stateHook = formFiber.alternate.memoizedState);
    dispatchSetStateInternal(
      formFiber,
      stateHook.next.queue,
      {},
      requestUpdateLane()
    );
  }
  function useHostTransitionStatus() {
    return readContext(HostTransitionContext);
  }
  function updateId() {
    return updateWorkInProgressHook().memoizedState;
  }
  function updateRefresh() {
    return updateWorkInProgressHook().memoizedState;
  }
  function refreshCache(fiber) {
    for (var provider = fiber.return; null !== provider; ) {
      switch (provider.tag) {
        case 24:
        case 3:
          var lane = requestUpdateLane();
          fiber = createUpdate(lane);
          var root$69 = enqueueUpdate(provider, fiber, lane);
          null !== root$69 && (scheduleUpdateOnFiber(root$69, provider, lane), entangleTransitions(root$69, provider, lane));
          provider = { cache: createCache() };
          fiber.payload = provider;
          return;
      }
      provider = provider.return;
    }
  }
  function dispatchReducerAction(fiber, queue, action) {
    var lane = requestUpdateLane();
    action = {
      lane,
      revertLane: 0,
      gesture: null,
      action,
      hasEagerState: false,
      eagerState: null,
      next: null
    };
    isRenderPhaseUpdate(fiber) ? enqueueRenderPhaseUpdate(queue, action) : (action = enqueueConcurrentHookUpdate(fiber, queue, action, lane), null !== action && (scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane)));
  }
  function dispatchSetState(fiber, queue, action) {
    var lane = requestUpdateLane();
    dispatchSetStateInternal(fiber, queue, action, lane);
  }
  function dispatchSetStateInternal(fiber, queue, action, lane) {
    var update = {
      lane,
      revertLane: 0,
      gesture: null,
      action,
      hasEagerState: false,
      eagerState: null,
      next: null
    };
    if (isRenderPhaseUpdate(fiber)) enqueueRenderPhaseUpdate(queue, update);
    else {
      var alternate = fiber.alternate;
      if (0 === fiber.lanes && (null === alternate || 0 === alternate.lanes) && (alternate = queue.lastRenderedReducer, null !== alternate))
        try {
          var currentState = queue.lastRenderedState, eagerState = alternate(currentState, action);
          update.hasEagerState = true;
          update.eagerState = eagerState;
          if (objectIs(eagerState, currentState))
            return enqueueUpdate$1(fiber, queue, update, 0), null === workInProgressRoot && finishQueueingConcurrentUpdates(), false;
        } catch (error) {
        } finally {
        }
      action = enqueueConcurrentHookUpdate(fiber, queue, update, lane);
      if (null !== action)
        return scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane), true;
    }
    return false;
  }
  function dispatchOptimisticSetState(fiber, throwIfDuringRender, queue, action) {
    action = {
      lane: 2,
      revertLane: requestTransitionLane(),
      gesture: null,
      action,
      hasEagerState: false,
      eagerState: null,
      next: null
    };
    if (isRenderPhaseUpdate(fiber)) {
      if (throwIfDuringRender) throw Error(formatProdErrorMessage(479));
    } else
      throwIfDuringRender = enqueueConcurrentHookUpdate(
        fiber,
        queue,
        action,
        2
      ), null !== throwIfDuringRender && scheduleUpdateOnFiber(throwIfDuringRender, fiber, 2);
  }
  function isRenderPhaseUpdate(fiber) {
    var alternate = fiber.alternate;
    return fiber === currentlyRenderingFiber || null !== alternate && alternate === currentlyRenderingFiber;
  }
  function enqueueRenderPhaseUpdate(queue, update) {
    didScheduleRenderPhaseUpdateDuringThisPass = didScheduleRenderPhaseUpdate = true;
    var pending = queue.pending;
    null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
    queue.pending = update;
  }
  function entangleTransitionUpdate(root2, queue, lane) {
    if (0 !== (lane & 4194048)) {
      var queueLanes = queue.lanes;
      queueLanes &= root2.pendingLanes;
      lane |= queueLanes;
      queue.lanes = lane;
      markRootEntangled(root2, lane);
    }
  }
  var ContextOnlyDispatcher = {
    readContext,
    use,
    useCallback: throwInvalidHookError,
    useContext: throwInvalidHookError,
    useEffect: throwInvalidHookError,
    useImperativeHandle: throwInvalidHookError,
    useLayoutEffect: throwInvalidHookError,
    useInsertionEffect: throwInvalidHookError,
    useMemo: throwInvalidHookError,
    useReducer: throwInvalidHookError,
    useRef: throwInvalidHookError,
    useState: throwInvalidHookError,
    useDebugValue: throwInvalidHookError,
    useDeferredValue: throwInvalidHookError,
    useTransition: throwInvalidHookError,
    useSyncExternalStore: throwInvalidHookError,
    useId: throwInvalidHookError,
    useHostTransitionStatus: throwInvalidHookError,
    useFormState: throwInvalidHookError,
    useActionState: throwInvalidHookError,
    useOptimistic: throwInvalidHookError,
    useMemoCache: throwInvalidHookError,
    useCacheRefresh: throwInvalidHookError
  };
  ContextOnlyDispatcher.useEffectEvent = throwInvalidHookError;
  var HooksDispatcherOnMount = {
    readContext,
    use,
    useCallback: function(callback, deps) {
      mountWorkInProgressHook().memoizedState = [
        callback,
        void 0 === deps ? null : deps
      ];
      return callback;
    },
    useContext: readContext,
    useEffect: mountEffect,
    useImperativeHandle: function(ref, create, deps) {
      deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
      mountEffectImpl(
        4194308,
        4,
        imperativeHandleEffect.bind(null, create, ref),
        deps
      );
    },
    useLayoutEffect: function(create, deps) {
      return mountEffectImpl(4194308, 4, create, deps);
    },
    useInsertionEffect: function(create, deps) {
      mountEffectImpl(4, 2, create, deps);
    },
    useMemo: function(nextCreate, deps) {
      var hook = mountWorkInProgressHook();
      deps = void 0 === deps ? null : deps;
      var nextValue = nextCreate();
      if (shouldDoubleInvokeUserFnsInHooksDEV) {
        setIsStrictModeForDevtools(true);
        try {
          nextCreate();
        } finally {
          setIsStrictModeForDevtools(false);
        }
      }
      hook.memoizedState = [nextValue, deps];
      return nextValue;
    },
    useReducer: function(reducer2, initialArg, init) {
      var hook = mountWorkInProgressHook();
      if (void 0 !== init) {
        var initialState = init(initialArg);
        if (shouldDoubleInvokeUserFnsInHooksDEV) {
          setIsStrictModeForDevtools(true);
          try {
            init(initialArg);
          } finally {
            setIsStrictModeForDevtools(false);
          }
        }
      } else initialState = initialArg;
      hook.memoizedState = hook.baseState = initialState;
      reducer2 = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: reducer2,
        lastRenderedState: initialState
      };
      hook.queue = reducer2;
      reducer2 = reducer2.dispatch = dispatchReducerAction.bind(
        null,
        currentlyRenderingFiber,
        reducer2
      );
      return [hook.memoizedState, reducer2];
    },
    useRef: function(initialValue) {
      var hook = mountWorkInProgressHook();
      initialValue = { current: initialValue };
      return hook.memoizedState = initialValue;
    },
    useState: function(initialState) {
      initialState = mountStateImpl(initialState);
      var queue = initialState.queue, dispatch = dispatchSetState.bind(null, currentlyRenderingFiber, queue);
      queue.dispatch = dispatch;
      return [initialState.memoizedState, dispatch];
    },
    useDebugValue: mountDebugValue,
    useDeferredValue: function(value, initialValue) {
      var hook = mountWorkInProgressHook();
      return mountDeferredValueImpl(hook, value, initialValue);
    },
    useTransition: function() {
      var stateHook = mountStateImpl(false);
      stateHook = startTransition.bind(
        null,
        currentlyRenderingFiber,
        stateHook.queue,
        true,
        false
      );
      mountWorkInProgressHook().memoizedState = stateHook;
      return [false, stateHook];
    },
    useSyncExternalStore: function(subscribe, getSnapshot, getServerSnapshot) {
      var fiber = currentlyRenderingFiber, hook = mountWorkInProgressHook();
      if (isHydrating) {
        if (void 0 === getServerSnapshot)
          throw Error(formatProdErrorMessage(407));
        getServerSnapshot = getServerSnapshot();
      } else {
        getServerSnapshot = getSnapshot();
        if (null === workInProgressRoot)
          throw Error(formatProdErrorMessage(349));
        0 !== (workInProgressRootRenderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
      }
      hook.memoizedState = getServerSnapshot;
      var inst = { value: getServerSnapshot, getSnapshot };
      hook.queue = inst;
      mountEffect(subscribeToStore.bind(null, fiber, inst, subscribe), [
        subscribe
      ]);
      fiber.flags |= 2048;
      pushSimpleEffect(
        9,
        { destroy: void 0 },
        updateStoreInstance.bind(
          null,
          fiber,
          inst,
          getServerSnapshot,
          getSnapshot
        ),
        null
      );
      return getServerSnapshot;
    },
    useId: function() {
      var hook = mountWorkInProgressHook(), identifierPrefix = workInProgressRoot.identifierPrefix;
      if (isHydrating) {
        var JSCompiler_inline_result = treeContextOverflow;
        var idWithLeadingBit = treeContextId;
        JSCompiler_inline_result = (idWithLeadingBit & ~(1 << 32 - clz32(idWithLeadingBit) - 1)).toString(32) + JSCompiler_inline_result;
        identifierPrefix = "_" + identifierPrefix + "R_" + JSCompiler_inline_result;
        JSCompiler_inline_result = localIdCounter++;
        0 < JSCompiler_inline_result && (identifierPrefix += "H" + JSCompiler_inline_result.toString(32));
        identifierPrefix += "_";
      } else
        JSCompiler_inline_result = globalClientIdCounter++, identifierPrefix = "_" + identifierPrefix + "r_" + JSCompiler_inline_result.toString(32) + "_";
      return hook.memoizedState = identifierPrefix;
    },
    useHostTransitionStatus,
    useFormState: mountActionState,
    useActionState: mountActionState,
    useOptimistic: function(passthrough) {
      var hook = mountWorkInProgressHook();
      hook.memoizedState = hook.baseState = passthrough;
      var queue = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      hook.queue = queue;
      hook = dispatchOptimisticSetState.bind(
        null,
        currentlyRenderingFiber,
        true,
        queue
      );
      queue.dispatch = hook;
      return [passthrough, hook];
    },
    useMemoCache,
    useCacheRefresh: function() {
      return mountWorkInProgressHook().memoizedState = refreshCache.bind(
        null,
        currentlyRenderingFiber
      );
    },
    useEffectEvent: function(callback) {
      var hook = mountWorkInProgressHook(), ref = { impl: callback };
      hook.memoizedState = ref;
      return function() {
        if (0 !== (executionContext & 2))
          throw Error(formatProdErrorMessage(440));
        return ref.impl.apply(void 0, arguments);
      };
    }
  }, HooksDispatcherOnUpdate = {
    readContext,
    use,
    useCallback: updateCallback,
    useContext: readContext,
    useEffect: updateEffect,
    useImperativeHandle: updateImperativeHandle,
    useInsertionEffect: updateInsertionEffect,
    useLayoutEffect: updateLayoutEffect,
    useMemo: updateMemo,
    useReducer: updateReducer,
    useRef: updateRef,
    useState: function() {
      return updateReducer(basicStateReducer);
    },
    useDebugValue: mountDebugValue,
    useDeferredValue: function(value, initialValue) {
      var hook = updateWorkInProgressHook();
      return updateDeferredValueImpl(
        hook,
        currentHook.memoizedState,
        value,
        initialValue
      );
    },
    useTransition: function() {
      var booleanOrThenable = updateReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
      return [
        "boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable),
        start
      ];
    },
    useSyncExternalStore: updateSyncExternalStore,
    useId: updateId,
    useHostTransitionStatus,
    useFormState: updateActionState,
    useActionState: updateActionState,
    useOptimistic: function(passthrough, reducer2) {
      var hook = updateWorkInProgressHook();
      return updateOptimisticImpl(hook, currentHook, passthrough, reducer2);
    },
    useMemoCache,
    useCacheRefresh: updateRefresh
  };
  HooksDispatcherOnUpdate.useEffectEvent = updateEvent;
  var HooksDispatcherOnRerender = {
    readContext,
    use,
    useCallback: updateCallback,
    useContext: readContext,
    useEffect: updateEffect,
    useImperativeHandle: updateImperativeHandle,
    useInsertionEffect: updateInsertionEffect,
    useLayoutEffect: updateLayoutEffect,
    useMemo: updateMemo,
    useReducer: rerenderReducer,
    useRef: updateRef,
    useState: function() {
      return rerenderReducer(basicStateReducer);
    },
    useDebugValue: mountDebugValue,
    useDeferredValue: function(value, initialValue) {
      var hook = updateWorkInProgressHook();
      return null === currentHook ? mountDeferredValueImpl(hook, value, initialValue) : updateDeferredValueImpl(
        hook,
        currentHook.memoizedState,
        value,
        initialValue
      );
    },
    useTransition: function() {
      var booleanOrThenable = rerenderReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
      return [
        "boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable),
        start
      ];
    },
    useSyncExternalStore: updateSyncExternalStore,
    useId: updateId,
    useHostTransitionStatus,
    useFormState: rerenderActionState,
    useActionState: rerenderActionState,
    useOptimistic: function(passthrough, reducer2) {
      var hook = updateWorkInProgressHook();
      if (null !== currentHook)
        return updateOptimisticImpl(hook, currentHook, passthrough, reducer2);
      hook.baseState = passthrough;
      return [passthrough, hook.queue.dispatch];
    },
    useMemoCache,
    useCacheRefresh: updateRefresh
  };
  HooksDispatcherOnRerender.useEffectEvent = updateEvent;
  function applyDerivedStateFromProps(workInProgress2, ctor, getDerivedStateFromProps, nextProps) {
    ctor = workInProgress2.memoizedState;
    getDerivedStateFromProps = getDerivedStateFromProps(nextProps, ctor);
    getDerivedStateFromProps = null === getDerivedStateFromProps || void 0 === getDerivedStateFromProps ? ctor : assign({}, ctor, getDerivedStateFromProps);
    workInProgress2.memoizedState = getDerivedStateFromProps;
    0 === workInProgress2.lanes && (workInProgress2.updateQueue.baseState = getDerivedStateFromProps);
  }
  var classComponentUpdater = {
    enqueueSetState: function(inst, payload, callback) {
      inst = inst._reactInternals;
      var lane = requestUpdateLane(), update = createUpdate(lane);
      update.payload = payload;
      void 0 !== callback && null !== callback && (update.callback = callback);
      payload = enqueueUpdate(inst, update, lane);
      null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
    },
    enqueueReplaceState: function(inst, payload, callback) {
      inst = inst._reactInternals;
      var lane = requestUpdateLane(), update = createUpdate(lane);
      update.tag = 1;
      update.payload = payload;
      void 0 !== callback && null !== callback && (update.callback = callback);
      payload = enqueueUpdate(inst, update, lane);
      null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
    },
    enqueueForceUpdate: function(inst, callback) {
      inst = inst._reactInternals;
      var lane = requestUpdateLane(), update = createUpdate(lane);
      update.tag = 2;
      void 0 !== callback && null !== callback && (update.callback = callback);
      callback = enqueueUpdate(inst, update, lane);
      null !== callback && (scheduleUpdateOnFiber(callback, inst, lane), entangleTransitions(callback, inst, lane));
    }
  };
  function checkShouldComponentUpdate(workInProgress2, ctor, oldProps, newProps, oldState, newState, nextContext) {
    workInProgress2 = workInProgress2.stateNode;
    return "function" === typeof workInProgress2.shouldComponentUpdate ? workInProgress2.shouldComponentUpdate(newProps, newState, nextContext) : ctor.prototype && ctor.prototype.isPureReactComponent ? !shallowEqual(oldProps, newProps) || !shallowEqual(oldState, newState) : true;
  }
  function callComponentWillReceiveProps(workInProgress2, instance, newProps, nextContext) {
    workInProgress2 = instance.state;
    "function" === typeof instance.componentWillReceiveProps && instance.componentWillReceiveProps(newProps, nextContext);
    "function" === typeof instance.UNSAFE_componentWillReceiveProps && instance.UNSAFE_componentWillReceiveProps(newProps, nextContext);
    instance.state !== workInProgress2 && classComponentUpdater.enqueueReplaceState(instance, instance.state, null);
  }
  function resolveClassComponentProps(Component, baseProps) {
    var newProps = baseProps;
    if ("ref" in baseProps) {
      newProps = {};
      for (var propName in baseProps)
        "ref" !== propName && (newProps[propName] = baseProps[propName]);
    }
    if (Component = Component.defaultProps) {
      newProps === baseProps && (newProps = assign({}, newProps));
      for (var propName$73 in Component)
        void 0 === newProps[propName$73] && (newProps[propName$73] = Component[propName$73]);
    }
    return newProps;
  }
  function defaultOnUncaughtError(error) {
    reportGlobalError(error);
  }
  function defaultOnCaughtError(error) {
    console.error(error);
  }
  function defaultOnRecoverableError(error) {
    reportGlobalError(error);
  }
  function logUncaughtError(root2, errorInfo) {
    try {
      var onUncaughtError = root2.onUncaughtError;
      onUncaughtError(errorInfo.value, { componentStack: errorInfo.stack });
    } catch (e$74) {
      setTimeout(function() {
        throw e$74;
      });
    }
  }
  function logCaughtError(root2, boundary, errorInfo) {
    try {
      var onCaughtError = root2.onCaughtError;
      onCaughtError(errorInfo.value, {
        componentStack: errorInfo.stack,
        errorBoundary: 1 === boundary.tag ? boundary.stateNode : null
      });
    } catch (e$75) {
      setTimeout(function() {
        throw e$75;
      });
    }
  }
  function createRootErrorUpdate(root2, errorInfo, lane) {
    lane = createUpdate(lane);
    lane.tag = 3;
    lane.payload = { element: null };
    lane.callback = function() {
      logUncaughtError(root2, errorInfo);
    };
    return lane;
  }
  function createClassErrorUpdate(lane) {
    lane = createUpdate(lane);
    lane.tag = 3;
    return lane;
  }
  function initializeClassErrorUpdate(update, root2, fiber, errorInfo) {
    var getDerivedStateFromError = fiber.type.getDerivedStateFromError;
    if ("function" === typeof getDerivedStateFromError) {
      var error = errorInfo.value;
      update.payload = function() {
        return getDerivedStateFromError(error);
      };
      update.callback = function() {
        logCaughtError(root2, fiber, errorInfo);
      };
    }
    var inst = fiber.stateNode;
    null !== inst && "function" === typeof inst.componentDidCatch && (update.callback = function() {
      logCaughtError(root2, fiber, errorInfo);
      "function" !== typeof getDerivedStateFromError && (null === legacyErrorBoundariesThatAlreadyFailed ? legacyErrorBoundariesThatAlreadyFailed = /* @__PURE__ */ new Set([this]) : legacyErrorBoundariesThatAlreadyFailed.add(this));
      var stack = errorInfo.stack;
      this.componentDidCatch(errorInfo.value, {
        componentStack: null !== stack ? stack : ""
      });
    });
  }
  function throwException(root2, returnFiber, sourceFiber, value, rootRenderLanes) {
    sourceFiber.flags |= 32768;
    if (null !== value && "object" === typeof value && "function" === typeof value.then) {
      returnFiber = sourceFiber.alternate;
      null !== returnFiber && propagateParentContextChanges(
        returnFiber,
        sourceFiber,
        rootRenderLanes,
        true
      );
      sourceFiber = suspenseHandlerStackCursor.current;
      if (null !== sourceFiber) {
        switch (sourceFiber.tag) {
          case 31:
          case 13:
            return null === shellBoundary ? renderDidSuspendDelayIfPossible() : null === sourceFiber.alternate && 0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 3), sourceFiber.flags &= -257, sourceFiber.flags |= 65536, sourceFiber.lanes = rootRenderLanes, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? sourceFiber.updateQueue = /* @__PURE__ */ new Set([value]) : returnFiber.add(value), attachPingListener(root2, value, rootRenderLanes)), false;
          case 22:
            return sourceFiber.flags |= 65536, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? (returnFiber = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([value])
            }, sourceFiber.updateQueue = returnFiber) : (sourceFiber = returnFiber.retryQueue, null === sourceFiber ? returnFiber.retryQueue = /* @__PURE__ */ new Set([value]) : sourceFiber.add(value)), attachPingListener(root2, value, rootRenderLanes)), false;
        }
        throw Error(formatProdErrorMessage(435, sourceFiber.tag));
      }
      attachPingListener(root2, value, rootRenderLanes);
      renderDidSuspendDelayIfPossible();
      return false;
    }
    if (isHydrating)
      return returnFiber = suspenseHandlerStackCursor.current, null !== returnFiber ? (0 === (returnFiber.flags & 65536) && (returnFiber.flags |= 256), returnFiber.flags |= 65536, returnFiber.lanes = rootRenderLanes, value !== HydrationMismatchException && (root2 = Error(formatProdErrorMessage(422), { cause: value }), queueHydrationError(createCapturedValueAtFiber(root2, sourceFiber)))) : (value !== HydrationMismatchException && (returnFiber = Error(formatProdErrorMessage(423), {
        cause: value
      }), queueHydrationError(
        createCapturedValueAtFiber(returnFiber, sourceFiber)
      )), root2 = root2.current.alternate, root2.flags |= 65536, rootRenderLanes &= -rootRenderLanes, root2.lanes |= rootRenderLanes, value = createCapturedValueAtFiber(value, sourceFiber), rootRenderLanes = createRootErrorUpdate(
        root2.stateNode,
        value,
        rootRenderLanes
      ), enqueueCapturedUpdate(root2, rootRenderLanes), 4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2)), false;
    var wrapperError = Error(formatProdErrorMessage(520), { cause: value });
    wrapperError = createCapturedValueAtFiber(wrapperError, sourceFiber);
    null === workInProgressRootConcurrentErrors ? workInProgressRootConcurrentErrors = [wrapperError] : workInProgressRootConcurrentErrors.push(wrapperError);
    4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2);
    if (null === returnFiber) return true;
    value = createCapturedValueAtFiber(value, sourceFiber);
    sourceFiber = returnFiber;
    do {
      switch (sourceFiber.tag) {
        case 3:
          return sourceFiber.flags |= 65536, root2 = rootRenderLanes & -rootRenderLanes, sourceFiber.lanes |= root2, root2 = createRootErrorUpdate(sourceFiber.stateNode, value, root2), enqueueCapturedUpdate(sourceFiber, root2), false;
        case 1:
          if (returnFiber = sourceFiber.type, wrapperError = sourceFiber.stateNode, 0 === (sourceFiber.flags & 128) && ("function" === typeof returnFiber.getDerivedStateFromError || null !== wrapperError && "function" === typeof wrapperError.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(wrapperError))))
            return sourceFiber.flags |= 65536, rootRenderLanes &= -rootRenderLanes, sourceFiber.lanes |= rootRenderLanes, rootRenderLanes = createClassErrorUpdate(rootRenderLanes), initializeClassErrorUpdate(
              rootRenderLanes,
              root2,
              sourceFiber,
              value
            ), enqueueCapturedUpdate(sourceFiber, rootRenderLanes), false;
      }
      sourceFiber = sourceFiber.return;
    } while (null !== sourceFiber);
    return false;
  }
  var SelectiveHydrationException = Error(formatProdErrorMessage(461)), didReceiveUpdate = false;
  function reconcileChildren(current, workInProgress2, nextChildren, renderLanes2) {
    workInProgress2.child = null === current ? mountChildFibers(workInProgress2, null, nextChildren, renderLanes2) : reconcileChildFibers(
      workInProgress2,
      current.child,
      nextChildren,
      renderLanes2
    );
  }
  function updateForwardRef(current, workInProgress2, Component, nextProps, renderLanes2) {
    Component = Component.render;
    var ref = workInProgress2.ref;
    if ("ref" in nextProps) {
      var propsWithoutRef = {};
      for (var key in nextProps)
        "ref" !== key && (propsWithoutRef[key] = nextProps[key]);
    } else propsWithoutRef = nextProps;
    prepareToReadContext(workInProgress2);
    nextProps = renderWithHooks(
      current,
      workInProgress2,
      Component,
      propsWithoutRef,
      ref,
      renderLanes2
    );
    key = checkDidRenderIdHook();
    if (null !== current && !didReceiveUpdate)
      return bailoutHooks(current, workInProgress2, renderLanes2), bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
    isHydrating && key && pushMaterializedTreeId(workInProgress2);
    workInProgress2.flags |= 1;
    reconcileChildren(current, workInProgress2, nextProps, renderLanes2);
    return workInProgress2.child;
  }
  function updateMemoComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
    if (null === current) {
      var type = Component.type;
      if ("function" === typeof type && !shouldConstruct(type) && void 0 === type.defaultProps && null === Component.compare)
        return workInProgress2.tag = 15, workInProgress2.type = type, updateSimpleMemoComponent(
          current,
          workInProgress2,
          type,
          nextProps,
          renderLanes2
        );
      current = createFiberFromTypeAndProps(
        Component.type,
        null,
        nextProps,
        workInProgress2,
        workInProgress2.mode,
        renderLanes2
      );
      current.ref = workInProgress2.ref;
      current.return = workInProgress2;
      return workInProgress2.child = current;
    }
    type = current.child;
    if (!checkScheduledUpdateOrContext(current, renderLanes2)) {
      var prevProps = type.memoizedProps;
      Component = Component.compare;
      Component = null !== Component ? Component : shallowEqual;
      if (Component(prevProps, nextProps) && current.ref === workInProgress2.ref)
        return bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
    }
    workInProgress2.flags |= 1;
    current = createWorkInProgress(type, nextProps);
    current.ref = workInProgress2.ref;
    current.return = workInProgress2;
    return workInProgress2.child = current;
  }
  function updateSimpleMemoComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
    if (null !== current) {
      var prevProps = current.memoizedProps;
      if (shallowEqual(prevProps, nextProps) && current.ref === workInProgress2.ref)
        if (didReceiveUpdate = false, workInProgress2.pendingProps = nextProps = prevProps, checkScheduledUpdateOrContext(current, renderLanes2))
          0 !== (current.flags & 131072) && (didReceiveUpdate = true);
        else
          return workInProgress2.lanes = current.lanes, bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
    }
    return updateFunctionComponent(
      current,
      workInProgress2,
      Component,
      nextProps,
      renderLanes2
    );
  }
  function updateOffscreenComponent(current, workInProgress2, renderLanes2, nextProps) {
    var nextChildren = nextProps.children, prevState = null !== current ? current.memoizedState : null;
    null === current && null === workInProgress2.stateNode && (workInProgress2.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    });
    if ("hidden" === nextProps.mode) {
      if (0 !== (workInProgress2.flags & 128)) {
        prevState = null !== prevState ? prevState.baseLanes | renderLanes2 : renderLanes2;
        if (null !== current) {
          nextProps = workInProgress2.child = current.child;
          for (nextChildren = 0; null !== nextProps; )
            nextChildren = nextChildren | nextProps.lanes | nextProps.childLanes, nextProps = nextProps.sibling;
          nextProps = nextChildren & ~prevState;
        } else nextProps = 0, workInProgress2.child = null;
        return deferHiddenOffscreenComponent(
          current,
          workInProgress2,
          prevState,
          renderLanes2,
          nextProps
        );
      }
      if (0 !== (renderLanes2 & 536870912))
        workInProgress2.memoizedState = { baseLanes: 0, cachePool: null }, null !== current && pushTransition(
          workInProgress2,
          null !== prevState ? prevState.cachePool : null
        ), null !== prevState ? pushHiddenContext(workInProgress2, prevState) : reuseHiddenContextOnStack(), pushOffscreenSuspenseHandler(workInProgress2);
      else
        return nextProps = workInProgress2.lanes = 536870912, deferHiddenOffscreenComponent(
          current,
          workInProgress2,
          null !== prevState ? prevState.baseLanes | renderLanes2 : renderLanes2,
          renderLanes2,
          nextProps
        );
    } else
      null !== prevState ? (pushTransition(workInProgress2, prevState.cachePool), pushHiddenContext(workInProgress2, prevState), reuseSuspenseHandlerOnStack(), workInProgress2.memoizedState = null) : (null !== current && pushTransition(workInProgress2, null), reuseHiddenContextOnStack(), reuseSuspenseHandlerOnStack());
    reconcileChildren(current, workInProgress2, nextChildren, renderLanes2);
    return workInProgress2.child;
  }
  function bailoutOffscreenComponent(current, workInProgress2) {
    null !== current && 22 === current.tag || null !== workInProgress2.stateNode || (workInProgress2.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    });
    return workInProgress2.sibling;
  }
  function deferHiddenOffscreenComponent(current, workInProgress2, nextBaseLanes, renderLanes2, remainingChildLanes) {
    var JSCompiler_inline_result = peekCacheFromPool();
    JSCompiler_inline_result = null === JSCompiler_inline_result ? null : { parent: CacheContext._currentValue, pool: JSCompiler_inline_result };
    workInProgress2.memoizedState = {
      baseLanes: nextBaseLanes,
      cachePool: JSCompiler_inline_result
    };
    null !== current && pushTransition(workInProgress2, null);
    reuseHiddenContextOnStack();
    pushOffscreenSuspenseHandler(workInProgress2);
    null !== current && propagateParentContextChanges(current, workInProgress2, renderLanes2, true);
    workInProgress2.childLanes = remainingChildLanes;
    return null;
  }
  function mountActivityChildren(workInProgress2, nextProps) {
    nextProps = mountWorkInProgressOffscreenFiber(
      { mode: nextProps.mode, children: nextProps.children },
      workInProgress2.mode
    );
    nextProps.ref = workInProgress2.ref;
    workInProgress2.child = nextProps;
    nextProps.return = workInProgress2;
    return nextProps;
  }
  function retryActivityComponentWithoutHydrating(current, workInProgress2, renderLanes2) {
    reconcileChildFibers(workInProgress2, current.child, null, renderLanes2);
    current = mountActivityChildren(workInProgress2, workInProgress2.pendingProps);
    current.flags |= 2;
    popSuspenseHandler(workInProgress2);
    workInProgress2.memoizedState = null;
    return current;
  }
  function updateActivityComponent(current, workInProgress2, renderLanes2) {
    var nextProps = workInProgress2.pendingProps, didSuspend = 0 !== (workInProgress2.flags & 128);
    workInProgress2.flags &= -129;
    if (null === current) {
      if (isHydrating) {
        if ("hidden" === nextProps.mode)
          return current = mountActivityChildren(workInProgress2, nextProps), workInProgress2.lanes = 536870912, bailoutOffscreenComponent(null, current);
        pushDehydratedActivitySuspenseHandler(workInProgress2);
        (current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(
          current,
          rootOrSingletonContext
        ), current = null !== current && "&" === current.data ? current : null, null !== current && (workInProgress2.memoizedState = {
          dehydrated: current,
          treeContext: null !== treeContextProvider ? { id: treeContextId, overflow: treeContextOverflow } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, renderLanes2 = createFiberFromDehydratedFragment(current), renderLanes2.return = workInProgress2, workInProgress2.child = renderLanes2, hydrationParentFiber = workInProgress2, nextHydratableInstance = null)) : current = null;
        if (null === current) throw throwOnHydrationMismatch(workInProgress2);
        workInProgress2.lanes = 536870912;
        return null;
      }
      return mountActivityChildren(workInProgress2, nextProps);
    }
    var prevState = current.memoizedState;
    if (null !== prevState) {
      var dehydrated = prevState.dehydrated;
      pushDehydratedActivitySuspenseHandler(workInProgress2);
      if (didSuspend)
        if (workInProgress2.flags & 256)
          workInProgress2.flags &= -257, workInProgress2 = retryActivityComponentWithoutHydrating(
            current,
            workInProgress2,
            renderLanes2
          );
        else if (null !== workInProgress2.memoizedState)
          workInProgress2.child = current.child, workInProgress2.flags |= 128, workInProgress2 = null;
        else throw Error(formatProdErrorMessage(558));
      else if (didReceiveUpdate || propagateParentContextChanges(current, workInProgress2, renderLanes2, false), didSuspend = 0 !== (renderLanes2 & current.childLanes), didReceiveUpdate || didSuspend) {
        nextProps = workInProgressRoot;
        if (null !== nextProps && (dehydrated = getBumpedLaneForHydration(nextProps, renderLanes2), 0 !== dehydrated && dehydrated !== prevState.retryLane))
          throw prevState.retryLane = dehydrated, enqueueConcurrentRenderForLane(current, dehydrated), scheduleUpdateOnFiber(nextProps, current, dehydrated), SelectiveHydrationException;
        renderDidSuspendDelayIfPossible();
        workInProgress2 = retryActivityComponentWithoutHydrating(
          current,
          workInProgress2,
          renderLanes2
        );
      } else
        current = prevState.treeContext, nextHydratableInstance = getNextHydratable(dehydrated.nextSibling), hydrationParentFiber = workInProgress2, isHydrating = true, hydrationErrors = null, rootOrSingletonContext = false, null !== current && restoreSuspendedTreeContext(workInProgress2, current), workInProgress2 = mountActivityChildren(workInProgress2, nextProps), workInProgress2.flags |= 4096;
      return workInProgress2;
    }
    current = createWorkInProgress(current.child, {
      mode: nextProps.mode,
      children: nextProps.children
    });
    current.ref = workInProgress2.ref;
    workInProgress2.child = current;
    current.return = workInProgress2;
    return current;
  }
  function markRef(current, workInProgress2) {
    var ref = workInProgress2.ref;
    if (null === ref)
      null !== current && null !== current.ref && (workInProgress2.flags |= 4194816);
    else {
      if ("function" !== typeof ref && "object" !== typeof ref)
        throw Error(formatProdErrorMessage(284));
      if (null === current || current.ref !== ref)
        workInProgress2.flags |= 4194816;
    }
  }
  function updateFunctionComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
    prepareToReadContext(workInProgress2);
    Component = renderWithHooks(
      current,
      workInProgress2,
      Component,
      nextProps,
      void 0,
      renderLanes2
    );
    nextProps = checkDidRenderIdHook();
    if (null !== current && !didReceiveUpdate)
      return bailoutHooks(current, workInProgress2, renderLanes2), bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
    isHydrating && nextProps && pushMaterializedTreeId(workInProgress2);
    workInProgress2.flags |= 1;
    reconcileChildren(current, workInProgress2, Component, renderLanes2);
    return workInProgress2.child;
  }
  function replayFunctionComponent(current, workInProgress2, nextProps, Component, secondArg, renderLanes2) {
    prepareToReadContext(workInProgress2);
    workInProgress2.updateQueue = null;
    nextProps = renderWithHooksAgain(
      workInProgress2,
      Component,
      nextProps,
      secondArg
    );
    finishRenderingHooks(current);
    Component = checkDidRenderIdHook();
    if (null !== current && !didReceiveUpdate)
      return bailoutHooks(current, workInProgress2, renderLanes2), bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
    isHydrating && Component && pushMaterializedTreeId(workInProgress2);
    workInProgress2.flags |= 1;
    reconcileChildren(current, workInProgress2, nextProps, renderLanes2);
    return workInProgress2.child;
  }
  function updateClassComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
    prepareToReadContext(workInProgress2);
    if (null === workInProgress2.stateNode) {
      var context = emptyContextObject, contextType = Component.contextType;
      "object" === typeof contextType && null !== contextType && (context = readContext(contextType));
      context = new Component(nextProps, context);
      workInProgress2.memoizedState = null !== context.state && void 0 !== context.state ? context.state : null;
      context.updater = classComponentUpdater;
      workInProgress2.stateNode = context;
      context._reactInternals = workInProgress2;
      context = workInProgress2.stateNode;
      context.props = nextProps;
      context.state = workInProgress2.memoizedState;
      context.refs = {};
      initializeUpdateQueue(workInProgress2);
      contextType = Component.contextType;
      context.context = "object" === typeof contextType && null !== contextType ? readContext(contextType) : emptyContextObject;
      context.state = workInProgress2.memoizedState;
      contextType = Component.getDerivedStateFromProps;
      "function" === typeof contextType && (applyDerivedStateFromProps(
        workInProgress2,
        Component,
        contextType,
        nextProps
      ), context.state = workInProgress2.memoizedState);
      "function" === typeof Component.getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || (contextType = context.state, "function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount(), contextType !== context.state && classComponentUpdater.enqueueReplaceState(context, context.state, null), processUpdateQueue(workInProgress2, nextProps, context, renderLanes2), suspendIfUpdateReadFromEntangledAsyncAction(), context.state = workInProgress2.memoizedState);
      "function" === typeof context.componentDidMount && (workInProgress2.flags |= 4194308);
      nextProps = true;
    } else if (null === current) {
      context = workInProgress2.stateNode;
      var unresolvedOldProps = workInProgress2.memoizedProps, oldProps = resolveClassComponentProps(Component, unresolvedOldProps);
      context.props = oldProps;
      var oldContext = context.context, contextType$jscomp$0 = Component.contextType;
      contextType = emptyContextObject;
      "object" === typeof contextType$jscomp$0 && null !== contextType$jscomp$0 && (contextType = readContext(contextType$jscomp$0));
      var getDerivedStateFromProps = Component.getDerivedStateFromProps;
      contextType$jscomp$0 = "function" === typeof getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate;
      unresolvedOldProps = workInProgress2.pendingProps !== unresolvedOldProps;
      contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (unresolvedOldProps || oldContext !== contextType) && callComponentWillReceiveProps(
        workInProgress2,
        context,
        nextProps,
        contextType
      );
      hasForceUpdate = false;
      var oldState = workInProgress2.memoizedState;
      context.state = oldState;
      processUpdateQueue(workInProgress2, nextProps, context, renderLanes2);
      suspendIfUpdateReadFromEntangledAsyncAction();
      oldContext = workInProgress2.memoizedState;
      unresolvedOldProps || oldState !== oldContext || hasForceUpdate ? ("function" === typeof getDerivedStateFromProps && (applyDerivedStateFromProps(
        workInProgress2,
        Component,
        getDerivedStateFromProps,
        nextProps
      ), oldContext = workInProgress2.memoizedState), (oldProps = hasForceUpdate || checkShouldComponentUpdate(
        workInProgress2,
        Component,
        oldProps,
        nextProps,
        oldState,
        oldContext,
        contextType
      )) ? (contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || ("function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount()), "function" === typeof context.componentDidMount && (workInProgress2.flags |= 4194308)) : ("function" === typeof context.componentDidMount && (workInProgress2.flags |= 4194308), workInProgress2.memoizedProps = nextProps, workInProgress2.memoizedState = oldContext), context.props = nextProps, context.state = oldContext, context.context = contextType, nextProps = oldProps) : ("function" === typeof context.componentDidMount && (workInProgress2.flags |= 4194308), nextProps = false);
    } else {
      context = workInProgress2.stateNode;
      cloneUpdateQueue(current, workInProgress2);
      contextType = workInProgress2.memoizedProps;
      contextType$jscomp$0 = resolveClassComponentProps(Component, contextType);
      context.props = contextType$jscomp$0;
      getDerivedStateFromProps = workInProgress2.pendingProps;
      oldState = context.context;
      oldContext = Component.contextType;
      oldProps = emptyContextObject;
      "object" === typeof oldContext && null !== oldContext && (oldProps = readContext(oldContext));
      unresolvedOldProps = Component.getDerivedStateFromProps;
      (oldContext = "function" === typeof unresolvedOldProps || "function" === typeof context.getSnapshotBeforeUpdate) || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (contextType !== getDerivedStateFromProps || oldState !== oldProps) && callComponentWillReceiveProps(
        workInProgress2,
        context,
        nextProps,
        oldProps
      );
      hasForceUpdate = false;
      oldState = workInProgress2.memoizedState;
      context.state = oldState;
      processUpdateQueue(workInProgress2, nextProps, context, renderLanes2);
      suspendIfUpdateReadFromEntangledAsyncAction();
      var newState = workInProgress2.memoizedState;
      contextType !== getDerivedStateFromProps || oldState !== newState || hasForceUpdate || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies) ? ("function" === typeof unresolvedOldProps && (applyDerivedStateFromProps(
        workInProgress2,
        Component,
        unresolvedOldProps,
        nextProps
      ), newState = workInProgress2.memoizedState), (contextType$jscomp$0 = hasForceUpdate || checkShouldComponentUpdate(
        workInProgress2,
        Component,
        contextType$jscomp$0,
        nextProps,
        oldState,
        newState,
        oldProps
      ) || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies)) ? (oldContext || "function" !== typeof context.UNSAFE_componentWillUpdate && "function" !== typeof context.componentWillUpdate || ("function" === typeof context.componentWillUpdate && context.componentWillUpdate(nextProps, newState, oldProps), "function" === typeof context.UNSAFE_componentWillUpdate && context.UNSAFE_componentWillUpdate(
        nextProps,
        newState,
        oldProps
      )), "function" === typeof context.componentDidUpdate && (workInProgress2.flags |= 4), "function" === typeof context.getSnapshotBeforeUpdate && (workInProgress2.flags |= 1024)) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 1024), workInProgress2.memoizedProps = nextProps, workInProgress2.memoizedState = newState), context.props = nextProps, context.state = newState, context.context = oldProps, nextProps = contextType$jscomp$0) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 1024), nextProps = false);
    }
    context = nextProps;
    markRef(current, workInProgress2);
    nextProps = 0 !== (workInProgress2.flags & 128);
    context || nextProps ? (context = workInProgress2.stateNode, Component = nextProps && "function" !== typeof Component.getDerivedStateFromError ? null : context.render(), workInProgress2.flags |= 1, null !== current && nextProps ? (workInProgress2.child = reconcileChildFibers(
      workInProgress2,
      current.child,
      null,
      renderLanes2
    ), workInProgress2.child = reconcileChildFibers(
      workInProgress2,
      null,
      Component,
      renderLanes2
    )) : reconcileChildren(current, workInProgress2, Component, renderLanes2), workInProgress2.memoizedState = context.state, current = workInProgress2.child) : current = bailoutOnAlreadyFinishedWork(
      current,
      workInProgress2,
      renderLanes2
    );
    return current;
  }
  function mountHostRootWithoutHydrating(current, workInProgress2, nextChildren, renderLanes2) {
    resetHydrationState();
    workInProgress2.flags |= 256;
    reconcileChildren(current, workInProgress2, nextChildren, renderLanes2);
    return workInProgress2.child;
  }
  var SUSPENDED_MARKER = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function mountSuspenseOffscreenState(renderLanes2) {
    return { baseLanes: renderLanes2, cachePool: getSuspendedCache() };
  }
  function getRemainingWorkInPrimaryTree(current, primaryTreeDidDefer, renderLanes2) {
    current = null !== current ? current.childLanes & ~renderLanes2 : 0;
    primaryTreeDidDefer && (current |= workInProgressDeferredLane);
    return current;
  }
  function updateSuspenseComponent(current, workInProgress2, renderLanes2) {
    var nextProps = workInProgress2.pendingProps, showFallback = false, didSuspend = 0 !== (workInProgress2.flags & 128), JSCompiler_temp;
    (JSCompiler_temp = didSuspend) || (JSCompiler_temp = null !== current && null === current.memoizedState ? false : 0 !== (suspenseStackCursor.current & 2));
    JSCompiler_temp && (showFallback = true, workInProgress2.flags &= -129);
    JSCompiler_temp = 0 !== (workInProgress2.flags & 32);
    workInProgress2.flags &= -33;
    if (null === current) {
      if (isHydrating) {
        showFallback ? pushPrimaryTreeSuspenseHandler(workInProgress2) : reuseSuspenseHandlerOnStack();
        (current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(
          current,
          rootOrSingletonContext
        ), current = null !== current && "&" !== current.data ? current : null, null !== current && (workInProgress2.memoizedState = {
          dehydrated: current,
          treeContext: null !== treeContextProvider ? { id: treeContextId, overflow: treeContextOverflow } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, renderLanes2 = createFiberFromDehydratedFragment(current), renderLanes2.return = workInProgress2, workInProgress2.child = renderLanes2, hydrationParentFiber = workInProgress2, nextHydratableInstance = null)) : current = null;
        if (null === current) throw throwOnHydrationMismatch(workInProgress2);
        isSuspenseInstanceFallback(current) ? workInProgress2.lanes = 32 : workInProgress2.lanes = 536870912;
        return null;
      }
      var nextPrimaryChildren = nextProps.children;
      nextProps = nextProps.fallback;
      if (showFallback)
        return reuseSuspenseHandlerOnStack(), showFallback = workInProgress2.mode, nextPrimaryChildren = mountWorkInProgressOffscreenFiber(
          { mode: "hidden", children: nextPrimaryChildren },
          showFallback
        ), nextProps = createFiberFromFragment(
          nextProps,
          showFallback,
          renderLanes2,
          null
        ), nextPrimaryChildren.return = workInProgress2, nextProps.return = workInProgress2, nextPrimaryChildren.sibling = nextProps, workInProgress2.child = nextPrimaryChildren, nextProps = workInProgress2.child, nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes2), nextProps.childLanes = getRemainingWorkInPrimaryTree(
          current,
          JSCompiler_temp,
          renderLanes2
        ), workInProgress2.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(null, nextProps);
      pushPrimaryTreeSuspenseHandler(workInProgress2);
      return mountSuspensePrimaryChildren(workInProgress2, nextPrimaryChildren);
    }
    var prevState = current.memoizedState;
    if (null !== prevState && (nextPrimaryChildren = prevState.dehydrated, null !== nextPrimaryChildren)) {
      if (didSuspend)
        workInProgress2.flags & 256 ? (pushPrimaryTreeSuspenseHandler(workInProgress2), workInProgress2.flags &= -257, workInProgress2 = retrySuspenseComponentWithoutHydrating(
          current,
          workInProgress2,
          renderLanes2
        )) : null !== workInProgress2.memoizedState ? (reuseSuspenseHandlerOnStack(), workInProgress2.child = current.child, workInProgress2.flags |= 128, workInProgress2 = null) : (reuseSuspenseHandlerOnStack(), nextPrimaryChildren = nextProps.fallback, showFallback = workInProgress2.mode, nextProps = mountWorkInProgressOffscreenFiber(
          { mode: "visible", children: nextProps.children },
          showFallback
        ), nextPrimaryChildren = createFiberFromFragment(
          nextPrimaryChildren,
          showFallback,
          renderLanes2,
          null
        ), nextPrimaryChildren.flags |= 2, nextProps.return = workInProgress2, nextPrimaryChildren.return = workInProgress2, nextProps.sibling = nextPrimaryChildren, workInProgress2.child = nextProps, reconcileChildFibers(
          workInProgress2,
          current.child,
          null,
          renderLanes2
        ), nextProps = workInProgress2.child, nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes2), nextProps.childLanes = getRemainingWorkInPrimaryTree(
          current,
          JSCompiler_temp,
          renderLanes2
        ), workInProgress2.memoizedState = SUSPENDED_MARKER, workInProgress2 = bailoutOffscreenComponent(null, nextProps));
      else if (pushPrimaryTreeSuspenseHandler(workInProgress2), isSuspenseInstanceFallback(nextPrimaryChildren)) {
        JSCompiler_temp = nextPrimaryChildren.nextSibling && nextPrimaryChildren.nextSibling.dataset;
        if (JSCompiler_temp) var digest = JSCompiler_temp.dgst;
        JSCompiler_temp = digest;
        nextProps = Error(formatProdErrorMessage(419));
        nextProps.stack = "";
        nextProps.digest = JSCompiler_temp;
        queueHydrationError({ value: nextProps, source: null, stack: null });
        workInProgress2 = retrySuspenseComponentWithoutHydrating(
          current,
          workInProgress2,
          renderLanes2
        );
      } else if (didReceiveUpdate || propagateParentContextChanges(current, workInProgress2, renderLanes2, false), JSCompiler_temp = 0 !== (renderLanes2 & current.childLanes), didReceiveUpdate || JSCompiler_temp) {
        JSCompiler_temp = workInProgressRoot;
        if (null !== JSCompiler_temp && (nextProps = getBumpedLaneForHydration(JSCompiler_temp, renderLanes2), 0 !== nextProps && nextProps !== prevState.retryLane))
          throw prevState.retryLane = nextProps, enqueueConcurrentRenderForLane(current, nextProps), scheduleUpdateOnFiber(JSCompiler_temp, current, nextProps), SelectiveHydrationException;
        isSuspenseInstancePending(nextPrimaryChildren) || renderDidSuspendDelayIfPossible();
        workInProgress2 = retrySuspenseComponentWithoutHydrating(
          current,
          workInProgress2,
          renderLanes2
        );
      } else
        isSuspenseInstancePending(nextPrimaryChildren) ? (workInProgress2.flags |= 192, workInProgress2.child = current.child, workInProgress2 = null) : (current = prevState.treeContext, nextHydratableInstance = getNextHydratable(
          nextPrimaryChildren.nextSibling
        ), hydrationParentFiber = workInProgress2, isHydrating = true, hydrationErrors = null, rootOrSingletonContext = false, null !== current && restoreSuspendedTreeContext(workInProgress2, current), workInProgress2 = mountSuspensePrimaryChildren(
          workInProgress2,
          nextProps.children
        ), workInProgress2.flags |= 4096);
      return workInProgress2;
    }
    if (showFallback)
      return reuseSuspenseHandlerOnStack(), nextPrimaryChildren = nextProps.fallback, showFallback = workInProgress2.mode, prevState = current.child, digest = prevState.sibling, nextProps = createWorkInProgress(prevState, {
        mode: "hidden",
        children: nextProps.children
      }), nextProps.subtreeFlags = prevState.subtreeFlags & 65011712, null !== digest ? nextPrimaryChildren = createWorkInProgress(
        digest,
        nextPrimaryChildren
      ) : (nextPrimaryChildren = createFiberFromFragment(
        nextPrimaryChildren,
        showFallback,
        renderLanes2,
        null
      ), nextPrimaryChildren.flags |= 2), nextPrimaryChildren.return = workInProgress2, nextProps.return = workInProgress2, nextProps.sibling = nextPrimaryChildren, workInProgress2.child = nextProps, bailoutOffscreenComponent(null, nextProps), nextProps = workInProgress2.child, nextPrimaryChildren = current.child.memoizedState, null === nextPrimaryChildren ? nextPrimaryChildren = mountSuspenseOffscreenState(renderLanes2) : (showFallback = nextPrimaryChildren.cachePool, null !== showFallback ? (prevState = CacheContext._currentValue, showFallback = showFallback.parent !== prevState ? { parent: prevState, pool: prevState } : showFallback) : showFallback = getSuspendedCache(), nextPrimaryChildren = {
        baseLanes: nextPrimaryChildren.baseLanes | renderLanes2,
        cachePool: showFallback
      }), nextProps.memoizedState = nextPrimaryChildren, nextProps.childLanes = getRemainingWorkInPrimaryTree(
        current,
        JSCompiler_temp,
        renderLanes2
      ), workInProgress2.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(current.child, nextProps);
    pushPrimaryTreeSuspenseHandler(workInProgress2);
    renderLanes2 = current.child;
    current = renderLanes2.sibling;
    renderLanes2 = createWorkInProgress(renderLanes2, {
      mode: "visible",
      children: nextProps.children
    });
    renderLanes2.return = workInProgress2;
    renderLanes2.sibling = null;
    null !== current && (JSCompiler_temp = workInProgress2.deletions, null === JSCompiler_temp ? (workInProgress2.deletions = [current], workInProgress2.flags |= 16) : JSCompiler_temp.push(current));
    workInProgress2.child = renderLanes2;
    workInProgress2.memoizedState = null;
    return renderLanes2;
  }
  function mountSuspensePrimaryChildren(workInProgress2, primaryChildren) {
    primaryChildren = mountWorkInProgressOffscreenFiber(
      { mode: "visible", children: primaryChildren },
      workInProgress2.mode
    );
    primaryChildren.return = workInProgress2;
    return workInProgress2.child = primaryChildren;
  }
  function mountWorkInProgressOffscreenFiber(offscreenProps, mode) {
    offscreenProps = createFiberImplClass(22, offscreenProps, null, mode);
    offscreenProps.lanes = 0;
    return offscreenProps;
  }
  function retrySuspenseComponentWithoutHydrating(current, workInProgress2, renderLanes2) {
    reconcileChildFibers(workInProgress2, current.child, null, renderLanes2);
    current = mountSuspensePrimaryChildren(
      workInProgress2,
      workInProgress2.pendingProps.children
    );
    current.flags |= 2;
    workInProgress2.memoizedState = null;
    return current;
  }
  function scheduleSuspenseWorkOnFiber(fiber, renderLanes2, propagationRoot) {
    fiber.lanes |= renderLanes2;
    var alternate = fiber.alternate;
    null !== alternate && (alternate.lanes |= renderLanes2);
    scheduleContextWorkOnParentPath(fiber.return, renderLanes2, propagationRoot);
  }
  function initSuspenseListRenderState(workInProgress2, isBackwards, tail, lastContentRow, tailMode, treeForkCount2) {
    var renderState = workInProgress2.memoizedState;
    null === renderState ? workInProgress2.memoizedState = {
      isBackwards,
      rendering: null,
      renderingStartTime: 0,
      last: lastContentRow,
      tail,
      tailMode,
      treeForkCount: treeForkCount2
    } : (renderState.isBackwards = isBackwards, renderState.rendering = null, renderState.renderingStartTime = 0, renderState.last = lastContentRow, renderState.tail = tail, renderState.tailMode = tailMode, renderState.treeForkCount = treeForkCount2);
  }
  function updateSuspenseListComponent(current, workInProgress2, renderLanes2) {
    var nextProps = workInProgress2.pendingProps, revealOrder = nextProps.revealOrder, tailMode = nextProps.tail;
    nextProps = nextProps.children;
    var suspenseContext = suspenseStackCursor.current, shouldForceFallback = 0 !== (suspenseContext & 2);
    shouldForceFallback ? (suspenseContext = suspenseContext & 1 | 2, workInProgress2.flags |= 128) : suspenseContext &= 1;
    push(suspenseStackCursor, suspenseContext);
    reconcileChildren(current, workInProgress2, nextProps, renderLanes2);
    nextProps = isHydrating ? treeForkCount : 0;
    if (!shouldForceFallback && null !== current && 0 !== (current.flags & 128))
      a: for (current = workInProgress2.child; null !== current; ) {
        if (13 === current.tag)
          null !== current.memoizedState && scheduleSuspenseWorkOnFiber(current, renderLanes2, workInProgress2);
        else if (19 === current.tag)
          scheduleSuspenseWorkOnFiber(current, renderLanes2, workInProgress2);
        else if (null !== current.child) {
          current.child.return = current;
          current = current.child;
          continue;
        }
        if (current === workInProgress2) break a;
        for (; null === current.sibling; ) {
          if (null === current.return || current.return === workInProgress2)
            break a;
          current = current.return;
        }
        current.sibling.return = current.return;
        current = current.sibling;
      }
    switch (revealOrder) {
      case "forwards":
        renderLanes2 = workInProgress2.child;
        for (revealOrder = null; null !== renderLanes2; )
          current = renderLanes2.alternate, null !== current && null === findFirstSuspended(current) && (revealOrder = renderLanes2), renderLanes2 = renderLanes2.sibling;
        renderLanes2 = revealOrder;
        null === renderLanes2 ? (revealOrder = workInProgress2.child, workInProgress2.child = null) : (revealOrder = renderLanes2.sibling, renderLanes2.sibling = null);
        initSuspenseListRenderState(
          workInProgress2,
          false,
          revealOrder,
          renderLanes2,
          tailMode,
          nextProps
        );
        break;
      case "backwards":
      case "unstable_legacy-backwards":
        renderLanes2 = null;
        revealOrder = workInProgress2.child;
        for (workInProgress2.child = null; null !== revealOrder; ) {
          current = revealOrder.alternate;
          if (null !== current && null === findFirstSuspended(current)) {
            workInProgress2.child = revealOrder;
            break;
          }
          current = revealOrder.sibling;
          revealOrder.sibling = renderLanes2;
          renderLanes2 = revealOrder;
          revealOrder = current;
        }
        initSuspenseListRenderState(
          workInProgress2,
          true,
          renderLanes2,
          null,
          tailMode,
          nextProps
        );
        break;
      case "together":
        initSuspenseListRenderState(
          workInProgress2,
          false,
          null,
          null,
          void 0,
          nextProps
        );
        break;
      default:
        workInProgress2.memoizedState = null;
    }
    return workInProgress2.child;
  }
  function bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2) {
    null !== current && (workInProgress2.dependencies = current.dependencies);
    workInProgressRootSkippedLanes |= workInProgress2.lanes;
    if (0 === (renderLanes2 & workInProgress2.childLanes))
      if (null !== current) {
        if (propagateParentContextChanges(
          current,
          workInProgress2,
          renderLanes2,
          false
        ), 0 === (renderLanes2 & workInProgress2.childLanes))
          return null;
      } else return null;
    if (null !== current && workInProgress2.child !== current.child)
      throw Error(formatProdErrorMessage(153));
    if (null !== workInProgress2.child) {
      current = workInProgress2.child;
      renderLanes2 = createWorkInProgress(current, current.pendingProps);
      workInProgress2.child = renderLanes2;
      for (renderLanes2.return = workInProgress2; null !== current.sibling; )
        current = current.sibling, renderLanes2 = renderLanes2.sibling = createWorkInProgress(current, current.pendingProps), renderLanes2.return = workInProgress2;
      renderLanes2.sibling = null;
    }
    return workInProgress2.child;
  }
  function checkScheduledUpdateOrContext(current, renderLanes2) {
    if (0 !== (current.lanes & renderLanes2)) return true;
    current = current.dependencies;
    return null !== current && checkIfContextChanged(current) ? true : false;
  }
  function attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress2, renderLanes2) {
    switch (workInProgress2.tag) {
      case 3:
        pushHostContainer(workInProgress2, workInProgress2.stateNode.containerInfo);
        pushProvider(workInProgress2, CacheContext, current.memoizedState.cache);
        resetHydrationState();
        break;
      case 27:
      case 5:
        pushHostContext(workInProgress2);
        break;
      case 4:
        pushHostContainer(workInProgress2, workInProgress2.stateNode.containerInfo);
        break;
      case 10:
        pushProvider(
          workInProgress2,
          workInProgress2.type,
          workInProgress2.memoizedProps.value
        );
        break;
      case 31:
        if (null !== workInProgress2.memoizedState)
          return workInProgress2.flags |= 128, pushDehydratedActivitySuspenseHandler(workInProgress2), null;
        break;
      case 13:
        var state$102 = workInProgress2.memoizedState;
        if (null !== state$102) {
          if (null !== state$102.dehydrated)
            return pushPrimaryTreeSuspenseHandler(workInProgress2), workInProgress2.flags |= 128, null;
          if (0 !== (renderLanes2 & workInProgress2.child.childLanes))
            return updateSuspenseComponent(current, workInProgress2, renderLanes2);
          pushPrimaryTreeSuspenseHandler(workInProgress2);
          current = bailoutOnAlreadyFinishedWork(
            current,
            workInProgress2,
            renderLanes2
          );
          return null !== current ? current.sibling : null;
        }
        pushPrimaryTreeSuspenseHandler(workInProgress2);
        break;
      case 19:
        var didSuspendBefore = 0 !== (current.flags & 128);
        state$102 = 0 !== (renderLanes2 & workInProgress2.childLanes);
        state$102 || (propagateParentContextChanges(
          current,
          workInProgress2,
          renderLanes2,
          false
        ), state$102 = 0 !== (renderLanes2 & workInProgress2.childLanes));
        if (didSuspendBefore) {
          if (state$102)
            return updateSuspenseListComponent(
              current,
              workInProgress2,
              renderLanes2
            );
          workInProgress2.flags |= 128;
        }
        didSuspendBefore = workInProgress2.memoizedState;
        null !== didSuspendBefore && (didSuspendBefore.rendering = null, didSuspendBefore.tail = null, didSuspendBefore.lastEffect = null);
        push(suspenseStackCursor, suspenseStackCursor.current);
        if (state$102) break;
        else return null;
      case 22:
        return workInProgress2.lanes = 0, updateOffscreenComponent(
          current,
          workInProgress2,
          renderLanes2,
          workInProgress2.pendingProps
        );
      case 24:
        pushProvider(workInProgress2, CacheContext, current.memoizedState.cache);
    }
    return bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
  }
  function beginWork(current, workInProgress2, renderLanes2) {
    if (null !== current)
      if (current.memoizedProps !== workInProgress2.pendingProps)
        didReceiveUpdate = true;
      else {
        if (!checkScheduledUpdateOrContext(current, renderLanes2) && 0 === (workInProgress2.flags & 128))
          return didReceiveUpdate = false, attemptEarlyBailoutIfNoScheduledUpdate(
            current,
            workInProgress2,
            renderLanes2
          );
        didReceiveUpdate = 0 !== (current.flags & 131072) ? true : false;
      }
    else
      didReceiveUpdate = false, isHydrating && 0 !== (workInProgress2.flags & 1048576) && pushTreeId(workInProgress2, treeForkCount, workInProgress2.index);
    workInProgress2.lanes = 0;
    switch (workInProgress2.tag) {
      case 16:
        a: {
          var props = workInProgress2.pendingProps;
          current = resolveLazy(workInProgress2.elementType);
          workInProgress2.type = current;
          if ("function" === typeof current)
            shouldConstruct(current) ? (props = resolveClassComponentProps(current, props), workInProgress2.tag = 1, workInProgress2 = updateClassComponent(
              null,
              workInProgress2,
              current,
              props,
              renderLanes2
            )) : (workInProgress2.tag = 0, workInProgress2 = updateFunctionComponent(
              null,
              workInProgress2,
              current,
              props,
              renderLanes2
            ));
          else {
            if (void 0 !== current && null !== current) {
              var $$typeof = current.$$typeof;
              if ($$typeof === REACT_FORWARD_REF_TYPE) {
                workInProgress2.tag = 11;
                workInProgress2 = updateForwardRef(
                  null,
                  workInProgress2,
                  current,
                  props,
                  renderLanes2
                );
                break a;
              } else if ($$typeof === REACT_MEMO_TYPE) {
                workInProgress2.tag = 14;
                workInProgress2 = updateMemoComponent(
                  null,
                  workInProgress2,
                  current,
                  props,
                  renderLanes2
                );
                break a;
              }
            }
            workInProgress2 = getComponentNameFromType(current) || current;
            throw Error(formatProdErrorMessage(306, workInProgress2, ""));
          }
        }
        return workInProgress2;
      case 0:
        return updateFunctionComponent(
          current,
          workInProgress2,
          workInProgress2.type,
          workInProgress2.pendingProps,
          renderLanes2
        );
      case 1:
        return props = workInProgress2.type, $$typeof = resolveClassComponentProps(
          props,
          workInProgress2.pendingProps
        ), updateClassComponent(
          current,
          workInProgress2,
          props,
          $$typeof,
          renderLanes2
        );
      case 3:
        a: {
          pushHostContainer(
            workInProgress2,
            workInProgress2.stateNode.containerInfo
          );
          if (null === current) throw Error(formatProdErrorMessage(387));
          props = workInProgress2.pendingProps;
          var prevState = workInProgress2.memoizedState;
          $$typeof = prevState.element;
          cloneUpdateQueue(current, workInProgress2);
          processUpdateQueue(workInProgress2, props, null, renderLanes2);
          var nextState = workInProgress2.memoizedState;
          props = nextState.cache;
          pushProvider(workInProgress2, CacheContext, props);
          props !== prevState.cache && propagateContextChanges(
            workInProgress2,
            [CacheContext],
            renderLanes2,
            true
          );
          suspendIfUpdateReadFromEntangledAsyncAction();
          props = nextState.element;
          if (prevState.isDehydrated)
            if (prevState = {
              element: props,
              isDehydrated: false,
              cache: nextState.cache
            }, workInProgress2.updateQueue.baseState = prevState, workInProgress2.memoizedState = prevState, workInProgress2.flags & 256) {
              workInProgress2 = mountHostRootWithoutHydrating(
                current,
                workInProgress2,
                props,
                renderLanes2
              );
              break a;
            } else if (props !== $$typeof) {
              $$typeof = createCapturedValueAtFiber(
                Error(formatProdErrorMessage(424)),
                workInProgress2
              );
              queueHydrationError($$typeof);
              workInProgress2 = mountHostRootWithoutHydrating(
                current,
                workInProgress2,
                props,
                renderLanes2
              );
              break a;
            } else {
              current = workInProgress2.stateNode.containerInfo;
              switch (current.nodeType) {
                case 9:
                  current = current.body;
                  break;
                default:
                  current = "HTML" === current.nodeName ? current.ownerDocument.body : current;
              }
              nextHydratableInstance = getNextHydratable(current.firstChild);
              hydrationParentFiber = workInProgress2;
              isHydrating = true;
              hydrationErrors = null;
              rootOrSingletonContext = true;
              renderLanes2 = mountChildFibers(
                workInProgress2,
                null,
                props,
                renderLanes2
              );
              for (workInProgress2.child = renderLanes2; renderLanes2; )
                renderLanes2.flags = renderLanes2.flags & -3 | 4096, renderLanes2 = renderLanes2.sibling;
            }
          else {
            resetHydrationState();
            if (props === $$typeof) {
              workInProgress2 = bailoutOnAlreadyFinishedWork(
                current,
                workInProgress2,
                renderLanes2
              );
              break a;
            }
            reconcileChildren(current, workInProgress2, props, renderLanes2);
          }
          workInProgress2 = workInProgress2.child;
        }
        return workInProgress2;
      case 26:
        return markRef(current, workInProgress2), null === current ? (renderLanes2 = getResource(
          workInProgress2.type,
          null,
          workInProgress2.pendingProps,
          null
        )) ? workInProgress2.memoizedState = renderLanes2 : isHydrating || (renderLanes2 = workInProgress2.type, current = workInProgress2.pendingProps, props = getOwnerDocumentFromRootContainer(
          rootInstanceStackCursor.current
        ).createElement(renderLanes2), props[internalInstanceKey] = workInProgress2, props[internalPropsKey] = current, setInitialProperties(props, renderLanes2, current), markNodeAsHoistable(props), workInProgress2.stateNode = props) : workInProgress2.memoizedState = getResource(
          workInProgress2.type,
          current.memoizedProps,
          workInProgress2.pendingProps,
          current.memoizedState
        ), null;
      case 27:
        return pushHostContext(workInProgress2), null === current && isHydrating && (props = workInProgress2.stateNode = resolveSingletonInstance(
          workInProgress2.type,
          workInProgress2.pendingProps,
          rootInstanceStackCursor.current
        ), hydrationParentFiber = workInProgress2, rootOrSingletonContext = true, $$typeof = nextHydratableInstance, isSingletonScope(workInProgress2.type) ? (previousHydratableOnEnteringScopedSingleton = $$typeof, nextHydratableInstance = getNextHydratable(props.firstChild)) : nextHydratableInstance = $$typeof), reconcileChildren(
          current,
          workInProgress2,
          workInProgress2.pendingProps.children,
          renderLanes2
        ), markRef(current, workInProgress2), null === current && (workInProgress2.flags |= 4194304), workInProgress2.child;
      case 5:
        if (null === current && isHydrating) {
          if ($$typeof = props = nextHydratableInstance)
            props = canHydrateInstance(
              props,
              workInProgress2.type,
              workInProgress2.pendingProps,
              rootOrSingletonContext
            ), null !== props ? (workInProgress2.stateNode = props, hydrationParentFiber = workInProgress2, nextHydratableInstance = getNextHydratable(props.firstChild), rootOrSingletonContext = false, $$typeof = true) : $$typeof = false;
          $$typeof || throwOnHydrationMismatch(workInProgress2);
        }
        pushHostContext(workInProgress2);
        $$typeof = workInProgress2.type;
        prevState = workInProgress2.pendingProps;
        nextState = null !== current ? current.memoizedProps : null;
        props = prevState.children;
        shouldSetTextContent($$typeof, prevState) ? props = null : null !== nextState && shouldSetTextContent($$typeof, nextState) && (workInProgress2.flags |= 32);
        null !== workInProgress2.memoizedState && ($$typeof = renderWithHooks(
          current,
          workInProgress2,
          TransitionAwareHostComponent,
          null,
          null,
          renderLanes2
        ), HostTransitionContext._currentValue = $$typeof);
        markRef(current, workInProgress2);
        reconcileChildren(current, workInProgress2, props, renderLanes2);
        return workInProgress2.child;
      case 6:
        if (null === current && isHydrating) {
          if (current = renderLanes2 = nextHydratableInstance)
            renderLanes2 = canHydrateTextInstance(
              renderLanes2,
              workInProgress2.pendingProps,
              rootOrSingletonContext
            ), null !== renderLanes2 ? (workInProgress2.stateNode = renderLanes2, hydrationParentFiber = workInProgress2, nextHydratableInstance = null, current = true) : current = false;
          current || throwOnHydrationMismatch(workInProgress2);
        }
        return null;
      case 13:
        return updateSuspenseComponent(current, workInProgress2, renderLanes2);
      case 4:
        return pushHostContainer(
          workInProgress2,
          workInProgress2.stateNode.containerInfo
        ), props = workInProgress2.pendingProps, null === current ? workInProgress2.child = reconcileChildFibers(
          workInProgress2,
          null,
          props,
          renderLanes2
        ) : reconcileChildren(current, workInProgress2, props, renderLanes2), workInProgress2.child;
      case 11:
        return updateForwardRef(
          current,
          workInProgress2,
          workInProgress2.type,
          workInProgress2.pendingProps,
          renderLanes2
        );
      case 7:
        return reconcileChildren(
          current,
          workInProgress2,
          workInProgress2.pendingProps,
          renderLanes2
        ), workInProgress2.child;
      case 8:
        return reconcileChildren(
          current,
          workInProgress2,
          workInProgress2.pendingProps.children,
          renderLanes2
        ), workInProgress2.child;
      case 12:
        return reconcileChildren(
          current,
          workInProgress2,
          workInProgress2.pendingProps.children,
          renderLanes2
        ), workInProgress2.child;
      case 10:
        return props = workInProgress2.pendingProps, pushProvider(workInProgress2, workInProgress2.type, props.value), reconcileChildren(current, workInProgress2, props.children, renderLanes2), workInProgress2.child;
      case 9:
        return $$typeof = workInProgress2.type._context, props = workInProgress2.pendingProps.children, prepareToReadContext(workInProgress2), $$typeof = readContext($$typeof), props = props($$typeof), workInProgress2.flags |= 1, reconcileChildren(current, workInProgress2, props, renderLanes2), workInProgress2.child;
      case 14:
        return updateMemoComponent(
          current,
          workInProgress2,
          workInProgress2.type,
          workInProgress2.pendingProps,
          renderLanes2
        );
      case 15:
        return updateSimpleMemoComponent(
          current,
          workInProgress2,
          workInProgress2.type,
          workInProgress2.pendingProps,
          renderLanes2
        );
      case 19:
        return updateSuspenseListComponent(current, workInProgress2, renderLanes2);
      case 31:
        return updateActivityComponent(current, workInProgress2, renderLanes2);
      case 22:
        return updateOffscreenComponent(
          current,
          workInProgress2,
          renderLanes2,
          workInProgress2.pendingProps
        );
      case 24:
        return prepareToReadContext(workInProgress2), props = readContext(CacheContext), null === current ? ($$typeof = peekCacheFromPool(), null === $$typeof && ($$typeof = workInProgressRoot, prevState = createCache(), $$typeof.pooledCache = prevState, prevState.refCount++, null !== prevState && ($$typeof.pooledCacheLanes |= renderLanes2), $$typeof = prevState), workInProgress2.memoizedState = { parent: props, cache: $$typeof }, initializeUpdateQueue(workInProgress2), pushProvider(workInProgress2, CacheContext, $$typeof)) : (0 !== (current.lanes & renderLanes2) && (cloneUpdateQueue(current, workInProgress2), processUpdateQueue(workInProgress2, null, null, renderLanes2), suspendIfUpdateReadFromEntangledAsyncAction()), $$typeof = current.memoizedState, prevState = workInProgress2.memoizedState, $$typeof.parent !== props ? ($$typeof = { parent: props, cache: props }, workInProgress2.memoizedState = $$typeof, 0 === workInProgress2.lanes && (workInProgress2.memoizedState = workInProgress2.updateQueue.baseState = $$typeof), pushProvider(workInProgress2, CacheContext, props)) : (props = prevState.cache, pushProvider(workInProgress2, CacheContext, props), props !== $$typeof.cache && propagateContextChanges(
          workInProgress2,
          [CacheContext],
          renderLanes2,
          true
        ))), reconcileChildren(
          current,
          workInProgress2,
          workInProgress2.pendingProps.children,
          renderLanes2
        ), workInProgress2.child;
      case 29:
        throw workInProgress2.pendingProps;
    }
    throw Error(formatProdErrorMessage(156, workInProgress2.tag));
  }
  function markUpdate(workInProgress2) {
    workInProgress2.flags |= 4;
  }
  function preloadInstanceAndSuspendIfNeeded(workInProgress2, type, oldProps, newProps, renderLanes2) {
    if (type = 0 !== (workInProgress2.mode & 32)) type = false;
    if (type) {
      if (workInProgress2.flags |= 16777216, (renderLanes2 & 335544128) === renderLanes2)
        if (workInProgress2.stateNode.complete) workInProgress2.flags |= 8192;
        else if (shouldRemainOnPreviousScreen()) workInProgress2.flags |= 8192;
        else
          throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
    } else workInProgress2.flags &= -16777217;
  }
  function preloadResourceAndSuspendIfNeeded(workInProgress2, resource) {
    if ("stylesheet" !== resource.type || 0 !== (resource.state.loading & 4))
      workInProgress2.flags &= -16777217;
    else if (workInProgress2.flags |= 16777216, !preloadResource(resource))
      if (shouldRemainOnPreviousScreen()) workInProgress2.flags |= 8192;
      else
        throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
  }
  function scheduleRetryEffect(workInProgress2, retryQueue) {
    null !== retryQueue && (workInProgress2.flags |= 4);
    workInProgress2.flags & 16384 && (retryQueue = 22 !== workInProgress2.tag ? claimNextRetryLane() : 536870912, workInProgress2.lanes |= retryQueue, workInProgressSuspendedRetryLanes |= retryQueue);
  }
  function cutOffTailIfNeeded(renderState, hasRenderedATailFallback) {
    if (!isHydrating)
      switch (renderState.tailMode) {
        case "hidden":
          hasRenderedATailFallback = renderState.tail;
          for (var lastTailNode = null; null !== hasRenderedATailFallback; )
            null !== hasRenderedATailFallback.alternate && (lastTailNode = hasRenderedATailFallback), hasRenderedATailFallback = hasRenderedATailFallback.sibling;
          null === lastTailNode ? renderState.tail = null : lastTailNode.sibling = null;
          break;
        case "collapsed":
          lastTailNode = renderState.tail;
          for (var lastTailNode$106 = null; null !== lastTailNode; )
            null !== lastTailNode.alternate && (lastTailNode$106 = lastTailNode), lastTailNode = lastTailNode.sibling;
          null === lastTailNode$106 ? hasRenderedATailFallback || null === renderState.tail ? renderState.tail = null : renderState.tail.sibling = null : lastTailNode$106.sibling = null;
      }
  }
  function bubbleProperties(completedWork) {
    var didBailout = null !== completedWork.alternate && completedWork.alternate.child === completedWork.child, newChildLanes = 0, subtreeFlags = 0;
    if (didBailout)
      for (var child$107 = completedWork.child; null !== child$107; )
        newChildLanes |= child$107.lanes | child$107.childLanes, subtreeFlags |= child$107.subtreeFlags & 65011712, subtreeFlags |= child$107.flags & 65011712, child$107.return = completedWork, child$107 = child$107.sibling;
    else
      for (child$107 = completedWork.child; null !== child$107; )
        newChildLanes |= child$107.lanes | child$107.childLanes, subtreeFlags |= child$107.subtreeFlags, subtreeFlags |= child$107.flags, child$107.return = completedWork, child$107 = child$107.sibling;
    completedWork.subtreeFlags |= subtreeFlags;
    completedWork.childLanes = newChildLanes;
    return didBailout;
  }
  function completeWork(current, workInProgress2, renderLanes2) {
    var newProps = workInProgress2.pendingProps;
    popTreeContext(workInProgress2);
    switch (workInProgress2.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return bubbleProperties(workInProgress2), null;
      case 1:
        return bubbleProperties(workInProgress2), null;
      case 3:
        renderLanes2 = workInProgress2.stateNode;
        newProps = null;
        null !== current && (newProps = current.memoizedState.cache);
        workInProgress2.memoizedState.cache !== newProps && (workInProgress2.flags |= 2048);
        popProvider(CacheContext);
        popHostContainer();
        renderLanes2.pendingContext && (renderLanes2.context = renderLanes2.pendingContext, renderLanes2.pendingContext = null);
        if (null === current || null === current.child)
          popHydrationState(workInProgress2) ? markUpdate(workInProgress2) : null === current || current.memoizedState.isDehydrated && 0 === (workInProgress2.flags & 256) || (workInProgress2.flags |= 1024, upgradeHydrationErrorsToRecoverable());
        bubbleProperties(workInProgress2);
        return null;
      case 26:
        var type = workInProgress2.type, nextResource = workInProgress2.memoizedState;
        null === current ? (markUpdate(workInProgress2), null !== nextResource ? (bubbleProperties(workInProgress2), preloadResourceAndSuspendIfNeeded(workInProgress2, nextResource)) : (bubbleProperties(workInProgress2), preloadInstanceAndSuspendIfNeeded(
          workInProgress2,
          type,
          null,
          newProps,
          renderLanes2
        ))) : nextResource ? nextResource !== current.memoizedState ? (markUpdate(workInProgress2), bubbleProperties(workInProgress2), preloadResourceAndSuspendIfNeeded(workInProgress2, nextResource)) : (bubbleProperties(workInProgress2), workInProgress2.flags &= -16777217) : (current = current.memoizedProps, current !== newProps && markUpdate(workInProgress2), bubbleProperties(workInProgress2), preloadInstanceAndSuspendIfNeeded(
          workInProgress2,
          type,
          current,
          newProps,
          renderLanes2
        ));
        return null;
      case 27:
        popHostContext(workInProgress2);
        renderLanes2 = rootInstanceStackCursor.current;
        type = workInProgress2.type;
        if (null !== current && null != workInProgress2.stateNode)
          current.memoizedProps !== newProps && markUpdate(workInProgress2);
        else {
          if (!newProps) {
            if (null === workInProgress2.stateNode)
              throw Error(formatProdErrorMessage(166));
            bubbleProperties(workInProgress2);
            return null;
          }
          current = contextStackCursor.current;
          popHydrationState(workInProgress2) ? prepareToHydrateHostInstance(workInProgress2) : (current = resolveSingletonInstance(type, newProps, renderLanes2), workInProgress2.stateNode = current, markUpdate(workInProgress2));
        }
        bubbleProperties(workInProgress2);
        return null;
      case 5:
        popHostContext(workInProgress2);
        type = workInProgress2.type;
        if (null !== current && null != workInProgress2.stateNode)
          current.memoizedProps !== newProps && markUpdate(workInProgress2);
        else {
          if (!newProps) {
            if (null === workInProgress2.stateNode)
              throw Error(formatProdErrorMessage(166));
            bubbleProperties(workInProgress2);
            return null;
          }
          nextResource = contextStackCursor.current;
          if (popHydrationState(workInProgress2))
            prepareToHydrateHostInstance(workInProgress2);
          else {
            var ownerDocument = getOwnerDocumentFromRootContainer(
              rootInstanceStackCursor.current
            );
            switch (nextResource) {
              case 1:
                nextResource = ownerDocument.createElementNS(
                  "http://www.w3.org/2000/svg",
                  type
                );
                break;
              case 2:
                nextResource = ownerDocument.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  type
                );
                break;
              default:
                switch (type) {
                  case "svg":
                    nextResource = ownerDocument.createElementNS(
                      "http://www.w3.org/2000/svg",
                      type
                    );
                    break;
                  case "math":
                    nextResource = ownerDocument.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      type
                    );
                    break;
                  case "script":
                    nextResource = ownerDocument.createElement("div");
                    nextResource.innerHTML = "<script><\/script>";
                    nextResource = nextResource.removeChild(
                      nextResource.firstChild
                    );
                    break;
                  case "select":
                    nextResource = "string" === typeof newProps.is ? ownerDocument.createElement("select", {
                      is: newProps.is
                    }) : ownerDocument.createElement("select");
                    newProps.multiple ? nextResource.multiple = true : newProps.size && (nextResource.size = newProps.size);
                    break;
                  default:
                    nextResource = "string" === typeof newProps.is ? ownerDocument.createElement(type, { is: newProps.is }) : ownerDocument.createElement(type);
                }
            }
            nextResource[internalInstanceKey] = workInProgress2;
            nextResource[internalPropsKey] = newProps;
            a: for (ownerDocument = workInProgress2.child; null !== ownerDocument; ) {
              if (5 === ownerDocument.tag || 6 === ownerDocument.tag)
                nextResource.appendChild(ownerDocument.stateNode);
              else if (4 !== ownerDocument.tag && 27 !== ownerDocument.tag && null !== ownerDocument.child) {
                ownerDocument.child.return = ownerDocument;
                ownerDocument = ownerDocument.child;
                continue;
              }
              if (ownerDocument === workInProgress2) break a;
              for (; null === ownerDocument.sibling; ) {
                if (null === ownerDocument.return || ownerDocument.return === workInProgress2)
                  break a;
                ownerDocument = ownerDocument.return;
              }
              ownerDocument.sibling.return = ownerDocument.return;
              ownerDocument = ownerDocument.sibling;
            }
            workInProgress2.stateNode = nextResource;
            a: switch (setInitialProperties(nextResource, type, newProps), type) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                newProps = !!newProps.autoFocus;
                break a;
              case "img":
                newProps = true;
                break a;
              default:
                newProps = false;
            }
            newProps && markUpdate(workInProgress2);
          }
        }
        bubbleProperties(workInProgress2);
        preloadInstanceAndSuspendIfNeeded(
          workInProgress2,
          workInProgress2.type,
          null === current ? null : current.memoizedProps,
          workInProgress2.pendingProps,
          renderLanes2
        );
        return null;
      case 6:
        if (current && null != workInProgress2.stateNode)
          current.memoizedProps !== newProps && markUpdate(workInProgress2);
        else {
          if ("string" !== typeof newProps && null === workInProgress2.stateNode)
            throw Error(formatProdErrorMessage(166));
          current = rootInstanceStackCursor.current;
          if (popHydrationState(workInProgress2)) {
            current = workInProgress2.stateNode;
            renderLanes2 = workInProgress2.memoizedProps;
            newProps = null;
            type = hydrationParentFiber;
            if (null !== type)
              switch (type.tag) {
                case 27:
                case 5:
                  newProps = type.memoizedProps;
              }
            current[internalInstanceKey] = workInProgress2;
            current = current.nodeValue === renderLanes2 || null !== newProps && true === newProps.suppressHydrationWarning || checkForUnmatchedText(current.nodeValue, renderLanes2) ? true : false;
            current || throwOnHydrationMismatch(workInProgress2, true);
          } else
            current = getOwnerDocumentFromRootContainer(current).createTextNode(
              newProps
            ), current[internalInstanceKey] = workInProgress2, workInProgress2.stateNode = current;
        }
        bubbleProperties(workInProgress2);
        return null;
      case 31:
        renderLanes2 = workInProgress2.memoizedState;
        if (null === current || null !== current.memoizedState) {
          newProps = popHydrationState(workInProgress2);
          if (null !== renderLanes2) {
            if (null === current) {
              if (!newProps) throw Error(formatProdErrorMessage(318));
              current = workInProgress2.memoizedState;
              current = null !== current ? current.dehydrated : null;
              if (!current) throw Error(formatProdErrorMessage(557));
              current[internalInstanceKey] = workInProgress2;
            } else
              resetHydrationState(), 0 === (workInProgress2.flags & 128) && (workInProgress2.memoizedState = null), workInProgress2.flags |= 4;
            bubbleProperties(workInProgress2);
            current = false;
          } else
            renderLanes2 = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = renderLanes2), current = true;
          if (!current) {
            if (workInProgress2.flags & 256)
              return popSuspenseHandler(workInProgress2), workInProgress2;
            popSuspenseHandler(workInProgress2);
            return null;
          }
          if (0 !== (workInProgress2.flags & 128))
            throw Error(formatProdErrorMessage(558));
        }
        bubbleProperties(workInProgress2);
        return null;
      case 13:
        newProps = workInProgress2.memoizedState;
        if (null === current || null !== current.memoizedState && null !== current.memoizedState.dehydrated) {
          type = popHydrationState(workInProgress2);
          if (null !== newProps && null !== newProps.dehydrated) {
            if (null === current) {
              if (!type) throw Error(formatProdErrorMessage(318));
              type = workInProgress2.memoizedState;
              type = null !== type ? type.dehydrated : null;
              if (!type) throw Error(formatProdErrorMessage(317));
              type[internalInstanceKey] = workInProgress2;
            } else
              resetHydrationState(), 0 === (workInProgress2.flags & 128) && (workInProgress2.memoizedState = null), workInProgress2.flags |= 4;
            bubbleProperties(workInProgress2);
            type = false;
          } else
            type = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = type), type = true;
          if (!type) {
            if (workInProgress2.flags & 256)
              return popSuspenseHandler(workInProgress2), workInProgress2;
            popSuspenseHandler(workInProgress2);
            return null;
          }
        }
        popSuspenseHandler(workInProgress2);
        if (0 !== (workInProgress2.flags & 128))
          return workInProgress2.lanes = renderLanes2, workInProgress2;
        renderLanes2 = null !== newProps;
        current = null !== current && null !== current.memoizedState;
        renderLanes2 && (newProps = workInProgress2.child, type = null, null !== newProps.alternate && null !== newProps.alternate.memoizedState && null !== newProps.alternate.memoizedState.cachePool && (type = newProps.alternate.memoizedState.cachePool.pool), nextResource = null, null !== newProps.memoizedState && null !== newProps.memoizedState.cachePool && (nextResource = newProps.memoizedState.cachePool.pool), nextResource !== type && (newProps.flags |= 2048));
        renderLanes2 !== current && renderLanes2 && (workInProgress2.child.flags |= 8192);
        scheduleRetryEffect(workInProgress2, workInProgress2.updateQueue);
        bubbleProperties(workInProgress2);
        return null;
      case 4:
        return popHostContainer(), null === current && listenToAllSupportedEvents(workInProgress2.stateNode.containerInfo), bubbleProperties(workInProgress2), null;
      case 10:
        return popProvider(workInProgress2.type), bubbleProperties(workInProgress2), null;
      case 19:
        pop(suspenseStackCursor);
        newProps = workInProgress2.memoizedState;
        if (null === newProps) return bubbleProperties(workInProgress2), null;
        type = 0 !== (workInProgress2.flags & 128);
        nextResource = newProps.rendering;
        if (null === nextResource)
          if (type) cutOffTailIfNeeded(newProps, false);
          else {
            if (0 !== workInProgressRootExitStatus || null !== current && 0 !== (current.flags & 128))
              for (current = workInProgress2.child; null !== current; ) {
                nextResource = findFirstSuspended(current);
                if (null !== nextResource) {
                  workInProgress2.flags |= 128;
                  cutOffTailIfNeeded(newProps, false);
                  current = nextResource.updateQueue;
                  workInProgress2.updateQueue = current;
                  scheduleRetryEffect(workInProgress2, current);
                  workInProgress2.subtreeFlags = 0;
                  current = renderLanes2;
                  for (renderLanes2 = workInProgress2.child; null !== renderLanes2; )
                    resetWorkInProgress(renderLanes2, current), renderLanes2 = renderLanes2.sibling;
                  push(
                    suspenseStackCursor,
                    suspenseStackCursor.current & 1 | 2
                  );
                  isHydrating && pushTreeFork(workInProgress2, newProps.treeForkCount);
                  return workInProgress2.child;
                }
                current = current.sibling;
              }
            null !== newProps.tail && now() > workInProgressRootRenderTargetTime && (workInProgress2.flags |= 128, type = true, cutOffTailIfNeeded(newProps, false), workInProgress2.lanes = 4194304);
          }
        else {
          if (!type)
            if (current = findFirstSuspended(nextResource), null !== current) {
              if (workInProgress2.flags |= 128, type = true, current = current.updateQueue, workInProgress2.updateQueue = current, scheduleRetryEffect(workInProgress2, current), cutOffTailIfNeeded(newProps, true), null === newProps.tail && "hidden" === newProps.tailMode && !nextResource.alternate && !isHydrating)
                return bubbleProperties(workInProgress2), null;
            } else
              2 * now() - newProps.renderingStartTime > workInProgressRootRenderTargetTime && 536870912 !== renderLanes2 && (workInProgress2.flags |= 128, type = true, cutOffTailIfNeeded(newProps, false), workInProgress2.lanes = 4194304);
          newProps.isBackwards ? (nextResource.sibling = workInProgress2.child, workInProgress2.child = nextResource) : (current = newProps.last, null !== current ? current.sibling = nextResource : workInProgress2.child = nextResource, newProps.last = nextResource);
        }
        if (null !== newProps.tail)
          return current = newProps.tail, newProps.rendering = current, newProps.tail = current.sibling, newProps.renderingStartTime = now(), current.sibling = null, renderLanes2 = suspenseStackCursor.current, push(
            suspenseStackCursor,
            type ? renderLanes2 & 1 | 2 : renderLanes2 & 1
          ), isHydrating && pushTreeFork(workInProgress2, newProps.treeForkCount), current;
        bubbleProperties(workInProgress2);
        return null;
      case 22:
      case 23:
        return popSuspenseHandler(workInProgress2), popHiddenContext(), newProps = null !== workInProgress2.memoizedState, null !== current ? null !== current.memoizedState !== newProps && (workInProgress2.flags |= 8192) : newProps && (workInProgress2.flags |= 8192), newProps ? 0 !== (renderLanes2 & 536870912) && 0 === (workInProgress2.flags & 128) && (bubbleProperties(workInProgress2), workInProgress2.subtreeFlags & 6 && (workInProgress2.flags |= 8192)) : bubbleProperties(workInProgress2), renderLanes2 = workInProgress2.updateQueue, null !== renderLanes2 && scheduleRetryEffect(workInProgress2, renderLanes2.retryQueue), renderLanes2 = null, null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (renderLanes2 = current.memoizedState.cachePool.pool), newProps = null, null !== workInProgress2.memoizedState && null !== workInProgress2.memoizedState.cachePool && (newProps = workInProgress2.memoizedState.cachePool.pool), newProps !== renderLanes2 && (workInProgress2.flags |= 2048), null !== current && pop(resumedCache), null;
      case 24:
        return renderLanes2 = null, null !== current && (renderLanes2 = current.memoizedState.cache), workInProgress2.memoizedState.cache !== renderLanes2 && (workInProgress2.flags |= 2048), popProvider(CacheContext), bubbleProperties(workInProgress2), null;
      case 25:
        return null;
      case 30:
        return null;
    }
    throw Error(formatProdErrorMessage(156, workInProgress2.tag));
  }
  function unwindWork(current, workInProgress2) {
    popTreeContext(workInProgress2);
    switch (workInProgress2.tag) {
      case 1:
        return current = workInProgress2.flags, current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
      case 3:
        return popProvider(CacheContext), popHostContainer(), current = workInProgress2.flags, 0 !== (current & 65536) && 0 === (current & 128) ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
      case 26:
      case 27:
      case 5:
        return popHostContext(workInProgress2), null;
      case 31:
        if (null !== workInProgress2.memoizedState) {
          popSuspenseHandler(workInProgress2);
          if (null === workInProgress2.alternate)
            throw Error(formatProdErrorMessage(340));
          resetHydrationState();
        }
        current = workInProgress2.flags;
        return current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
      case 13:
        popSuspenseHandler(workInProgress2);
        current = workInProgress2.memoizedState;
        if (null !== current && null !== current.dehydrated) {
          if (null === workInProgress2.alternate)
            throw Error(formatProdErrorMessage(340));
          resetHydrationState();
        }
        current = workInProgress2.flags;
        return current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
      case 19:
        return pop(suspenseStackCursor), null;
      case 4:
        return popHostContainer(), null;
      case 10:
        return popProvider(workInProgress2.type), null;
      case 22:
      case 23:
        return popSuspenseHandler(workInProgress2), popHiddenContext(), null !== current && pop(resumedCache), current = workInProgress2.flags, current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
      case 24:
        return popProvider(CacheContext), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function unwindInterruptedWork(current, interruptedWork) {
    popTreeContext(interruptedWork);
    switch (interruptedWork.tag) {
      case 3:
        popProvider(CacheContext);
        popHostContainer();
        break;
      case 26:
      case 27:
      case 5:
        popHostContext(interruptedWork);
        break;
      case 4:
        popHostContainer();
        break;
      case 31:
        null !== interruptedWork.memoizedState && popSuspenseHandler(interruptedWork);
        break;
      case 13:
        popSuspenseHandler(interruptedWork);
        break;
      case 19:
        pop(suspenseStackCursor);
        break;
      case 10:
        popProvider(interruptedWork.type);
        break;
      case 22:
      case 23:
        popSuspenseHandler(interruptedWork);
        popHiddenContext();
        null !== current && pop(resumedCache);
        break;
      case 24:
        popProvider(CacheContext);
    }
  }
  function commitHookEffectListMount(flags, finishedWork) {
    try {
      var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
      if (null !== lastEffect) {
        var firstEffect = lastEffect.next;
        updateQueue = firstEffect;
        do {
          if ((updateQueue.tag & flags) === flags) {
            lastEffect = void 0;
            var create = updateQueue.create, inst = updateQueue.inst;
            lastEffect = create();
            inst.destroy = lastEffect;
          }
          updateQueue = updateQueue.next;
        } while (updateQueue !== firstEffect);
      }
    } catch (error) {
      captureCommitPhaseError(finishedWork, finishedWork.return, error);
    }
  }
  function commitHookEffectListUnmount(flags, finishedWork, nearestMountedAncestor$jscomp$0) {
    try {
      var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
      if (null !== lastEffect) {
        var firstEffect = lastEffect.next;
        updateQueue = firstEffect;
        do {
          if ((updateQueue.tag & flags) === flags) {
            var inst = updateQueue.inst, destroy = inst.destroy;
            if (void 0 !== destroy) {
              inst.destroy = void 0;
              lastEffect = finishedWork;
              var nearestMountedAncestor = nearestMountedAncestor$jscomp$0, destroy_ = destroy;
              try {
                destroy_();
              } catch (error) {
                captureCommitPhaseError(
                  lastEffect,
                  nearestMountedAncestor,
                  error
                );
              }
            }
          }
          updateQueue = updateQueue.next;
        } while (updateQueue !== firstEffect);
      }
    } catch (error) {
      captureCommitPhaseError(finishedWork, finishedWork.return, error);
    }
  }
  function commitClassCallbacks(finishedWork) {
    var updateQueue = finishedWork.updateQueue;
    if (null !== updateQueue) {
      var instance = finishedWork.stateNode;
      try {
        commitCallbacks(updateQueue, instance);
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
  }
  function safelyCallComponentWillUnmount(current, nearestMountedAncestor, instance) {
    instance.props = resolveClassComponentProps(
      current.type,
      current.memoizedProps
    );
    instance.state = current.memoizedState;
    try {
      instance.componentWillUnmount();
    } catch (error) {
      captureCommitPhaseError(current, nearestMountedAncestor, error);
    }
  }
  function safelyAttachRef(current, nearestMountedAncestor) {
    try {
      var ref = current.ref;
      if (null !== ref) {
        switch (current.tag) {
          case 26:
          case 27:
          case 5:
            var instanceToUse = current.stateNode;
            break;
          case 30:
            instanceToUse = current.stateNode;
            break;
          default:
            instanceToUse = current.stateNode;
        }
        "function" === typeof ref ? current.refCleanup = ref(instanceToUse) : ref.current = instanceToUse;
      }
    } catch (error) {
      captureCommitPhaseError(current, nearestMountedAncestor, error);
    }
  }
  function safelyDetachRef(current, nearestMountedAncestor) {
    var ref = current.ref, refCleanup = current.refCleanup;
    if (null !== ref)
      if ("function" === typeof refCleanup)
        try {
          refCleanup();
        } catch (error) {
          captureCommitPhaseError(current, nearestMountedAncestor, error);
        } finally {
          current.refCleanup = null, current = current.alternate, null != current && (current.refCleanup = null);
        }
      else if ("function" === typeof ref)
        try {
          ref(null);
        } catch (error$140) {
          captureCommitPhaseError(current, nearestMountedAncestor, error$140);
        }
      else ref.current = null;
  }
  function commitHostMount(finishedWork) {
    var type = finishedWork.type, props = finishedWork.memoizedProps, instance = finishedWork.stateNode;
    try {
      a: switch (type) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          props.autoFocus && instance.focus();
          break a;
        case "img":
          props.src ? instance.src = props.src : props.srcSet && (instance.srcset = props.srcSet);
      }
    } catch (error) {
      captureCommitPhaseError(finishedWork, finishedWork.return, error);
    }
  }
  function commitHostUpdate(finishedWork, newProps, oldProps) {
    try {
      var domElement = finishedWork.stateNode;
      updateProperties(domElement, finishedWork.type, oldProps, newProps);
      domElement[internalPropsKey] = newProps;
    } catch (error) {
      captureCommitPhaseError(finishedWork, finishedWork.return, error);
    }
  }
  function isHostParent(fiber) {
    return 5 === fiber.tag || 3 === fiber.tag || 26 === fiber.tag || 27 === fiber.tag && isSingletonScope(fiber.type) || 4 === fiber.tag;
  }
  function getHostSibling(fiber) {
    a: for (; ; ) {
      for (; null === fiber.sibling; ) {
        if (null === fiber.return || isHostParent(fiber.return)) return null;
        fiber = fiber.return;
      }
      fiber.sibling.return = fiber.return;
      for (fiber = fiber.sibling; 5 !== fiber.tag && 6 !== fiber.tag && 18 !== fiber.tag; ) {
        if (27 === fiber.tag && isSingletonScope(fiber.type)) continue a;
        if (fiber.flags & 2) continue a;
        if (null === fiber.child || 4 === fiber.tag) continue a;
        else fiber.child.return = fiber, fiber = fiber.child;
      }
      if (!(fiber.flags & 2)) return fiber.stateNode;
    }
  }
  function insertOrAppendPlacementNodeIntoContainer(node, before, parent) {
    var tag = node.tag;
    if (5 === tag || 6 === tag)
      node = node.stateNode, before ? (9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent).insertBefore(node, before) : (before = 9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent, before.appendChild(node), parent = parent._reactRootContainer, null !== parent && void 0 !== parent || null !== before.onclick || (before.onclick = noop$1));
    else if (4 !== tag && (27 === tag && isSingletonScope(node.type) && (parent = node.stateNode, before = null), node = node.child, null !== node))
      for (insertOrAppendPlacementNodeIntoContainer(node, before, parent), node = node.sibling; null !== node; )
        insertOrAppendPlacementNodeIntoContainer(node, before, parent), node = node.sibling;
  }
  function insertOrAppendPlacementNode(node, before, parent) {
    var tag = node.tag;
    if (5 === tag || 6 === tag)
      node = node.stateNode, before ? parent.insertBefore(node, before) : parent.appendChild(node);
    else if (4 !== tag && (27 === tag && isSingletonScope(node.type) && (parent = node.stateNode), node = node.child, null !== node))
      for (insertOrAppendPlacementNode(node, before, parent), node = node.sibling; null !== node; )
        insertOrAppendPlacementNode(node, before, parent), node = node.sibling;
  }
  function commitHostSingletonAcquisition(finishedWork) {
    var singleton = finishedWork.stateNode, props = finishedWork.memoizedProps;
    try {
      for (var type = finishedWork.type, attributes = singleton.attributes; attributes.length; )
        singleton.removeAttributeNode(attributes[0]);
      setInitialProperties(singleton, type, props);
      singleton[internalInstanceKey] = finishedWork;
      singleton[internalPropsKey] = props;
    } catch (error) {
      captureCommitPhaseError(finishedWork, finishedWork.return, error);
    }
  }
  var offscreenSubtreeIsHidden = false, offscreenSubtreeWasHidden = false, needsFormReset = false, PossiblyWeakSet = "function" === typeof WeakSet ? WeakSet : Set, nextEffect = null;
  function commitBeforeMutationEffects(root2, firstChild) {
    root2 = root2.containerInfo;
    eventsEnabled = _enabled;
    root2 = getActiveElementDeep(root2);
    if (hasSelectionCapabilities(root2)) {
      if ("selectionStart" in root2)
        var JSCompiler_temp = {
          start: root2.selectionStart,
          end: root2.selectionEnd
        };
      else
        a: {
          JSCompiler_temp = (JSCompiler_temp = root2.ownerDocument) && JSCompiler_temp.defaultView || window;
          var selection = JSCompiler_temp.getSelection && JSCompiler_temp.getSelection();
          if (selection && 0 !== selection.rangeCount) {
            JSCompiler_temp = selection.anchorNode;
            var anchorOffset = selection.anchorOffset, focusNode = selection.focusNode;
            selection = selection.focusOffset;
            try {
              JSCompiler_temp.nodeType, focusNode.nodeType;
            } catch (e$20) {
              JSCompiler_temp = null;
              break a;
            }
            var length = 0, start = -1, end = -1, indexWithinAnchor = 0, indexWithinFocus = 0, node = root2, parentNode = null;
            b: for (; ; ) {
              for (var next; ; ) {
                node !== JSCompiler_temp || 0 !== anchorOffset && 3 !== node.nodeType || (start = length + anchorOffset);
                node !== focusNode || 0 !== selection && 3 !== node.nodeType || (end = length + selection);
                3 === node.nodeType && (length += node.nodeValue.length);
                if (null === (next = node.firstChild)) break;
                parentNode = node;
                node = next;
              }
              for (; ; ) {
                if (node === root2) break b;
                parentNode === JSCompiler_temp && ++indexWithinAnchor === anchorOffset && (start = length);
                parentNode === focusNode && ++indexWithinFocus === selection && (end = length);
                if (null !== (next = node.nextSibling)) break;
                node = parentNode;
                parentNode = node.parentNode;
              }
              node = next;
            }
            JSCompiler_temp = -1 === start || -1 === end ? null : { start, end };
          } else JSCompiler_temp = null;
        }
      JSCompiler_temp = JSCompiler_temp || { start: 0, end: 0 };
    } else JSCompiler_temp = null;
    selectionInformation = { focusedElem: root2, selectionRange: JSCompiler_temp };
    _enabled = false;
    for (nextEffect = firstChild; null !== nextEffect; )
      if (firstChild = nextEffect, root2 = firstChild.child, 0 !== (firstChild.subtreeFlags & 1028) && null !== root2)
        root2.return = firstChild, nextEffect = root2;
      else
        for (; null !== nextEffect; ) {
          firstChild = nextEffect;
          focusNode = firstChild.alternate;
          root2 = firstChild.flags;
          switch (firstChild.tag) {
            case 0:
              if (0 !== (root2 & 4) && (root2 = firstChild.updateQueue, root2 = null !== root2 ? root2.events : null, null !== root2))
                for (JSCompiler_temp = 0; JSCompiler_temp < root2.length; JSCompiler_temp++)
                  anchorOffset = root2[JSCompiler_temp], anchorOffset.ref.impl = anchorOffset.nextImpl;
              break;
            case 11:
            case 15:
              break;
            case 1:
              if (0 !== (root2 & 1024) && null !== focusNode) {
                root2 = void 0;
                JSCompiler_temp = firstChild;
                anchorOffset = focusNode.memoizedProps;
                focusNode = focusNode.memoizedState;
                selection = JSCompiler_temp.stateNode;
                try {
                  var resolvedPrevProps = resolveClassComponentProps(
                    JSCompiler_temp.type,
                    anchorOffset
                  );
                  root2 = selection.getSnapshotBeforeUpdate(
                    resolvedPrevProps,
                    focusNode
                  );
                  selection.__reactInternalSnapshotBeforeUpdate = root2;
                } catch (error) {
                  captureCommitPhaseError(
                    JSCompiler_temp,
                    JSCompiler_temp.return,
                    error
                  );
                }
              }
              break;
            case 3:
              if (0 !== (root2 & 1024)) {
                if (root2 = firstChild.stateNode.containerInfo, JSCompiler_temp = root2.nodeType, 9 === JSCompiler_temp)
                  clearContainerSparingly(root2);
                else if (1 === JSCompiler_temp)
                  switch (root2.nodeName) {
                    case "HEAD":
                    case "HTML":
                    case "BODY":
                      clearContainerSparingly(root2);
                      break;
                    default:
                      root2.textContent = "";
                  }
              }
              break;
            case 5:
            case 26:
            case 27:
            case 6:
            case 4:
            case 17:
              break;
            default:
              if (0 !== (root2 & 1024)) throw Error(formatProdErrorMessage(163));
          }
          root2 = firstChild.sibling;
          if (null !== root2) {
            root2.return = firstChild.return;
            nextEffect = root2;
            break;
          }
          nextEffect = firstChild.return;
        }
  }
  function commitLayoutEffectOnFiber(finishedRoot, current, finishedWork) {
    var flags = finishedWork.flags;
    switch (finishedWork.tag) {
      case 0:
      case 11:
      case 15:
        recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
        flags & 4 && commitHookEffectListMount(5, finishedWork);
        break;
      case 1:
        recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
        if (flags & 4)
          if (finishedRoot = finishedWork.stateNode, null === current)
            try {
              finishedRoot.componentDidMount();
            } catch (error) {
              captureCommitPhaseError(finishedWork, finishedWork.return, error);
            }
          else {
            var prevProps = resolveClassComponentProps(
              finishedWork.type,
              current.memoizedProps
            );
            current = current.memoizedState;
            try {
              finishedRoot.componentDidUpdate(
                prevProps,
                current,
                finishedRoot.__reactInternalSnapshotBeforeUpdate
              );
            } catch (error$139) {
              captureCommitPhaseError(
                finishedWork,
                finishedWork.return,
                error$139
              );
            }
          }
        flags & 64 && commitClassCallbacks(finishedWork);
        flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
        break;
      case 3:
        recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
        if (flags & 64 && (finishedRoot = finishedWork.updateQueue, null !== finishedRoot)) {
          current = null;
          if (null !== finishedWork.child)
            switch (finishedWork.child.tag) {
              case 27:
              case 5:
                current = finishedWork.child.stateNode;
                break;
              case 1:
                current = finishedWork.child.stateNode;
            }
          try {
            commitCallbacks(finishedRoot, current);
          } catch (error) {
            captureCommitPhaseError(finishedWork, finishedWork.return, error);
          }
        }
        break;
      case 27:
        null === current && flags & 4 && commitHostSingletonAcquisition(finishedWork);
      case 26:
      case 5:
        recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
        null === current && flags & 4 && commitHostMount(finishedWork);
        flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
        break;
      case 12:
        recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
        break;
      case 31:
        recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
        flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
        break;
      case 13:
        recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
        flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
        flags & 64 && (finishedRoot = finishedWork.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot && (finishedWork = retryDehydratedSuspenseBoundary.bind(
          null,
          finishedWork
        ), registerSuspenseInstanceRetry(finishedRoot, finishedWork))));
        break;
      case 22:
        flags = null !== finishedWork.memoizedState || offscreenSubtreeIsHidden;
        if (!flags) {
          current = null !== current && null !== current.memoizedState || offscreenSubtreeWasHidden;
          prevProps = offscreenSubtreeIsHidden;
          var prevOffscreenSubtreeWasHidden = offscreenSubtreeWasHidden;
          offscreenSubtreeIsHidden = flags;
          (offscreenSubtreeWasHidden = current) && !prevOffscreenSubtreeWasHidden ? recursivelyTraverseReappearLayoutEffects(
            finishedRoot,
            finishedWork,
            0 !== (finishedWork.subtreeFlags & 8772)
          ) : recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
          offscreenSubtreeIsHidden = prevProps;
          offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden;
        }
        break;
      case 30:
        break;
      default:
        recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
    }
  }
  function detachFiberAfterEffects(fiber) {
    var alternate = fiber.alternate;
    null !== alternate && (fiber.alternate = null, detachFiberAfterEffects(alternate));
    fiber.child = null;
    fiber.deletions = null;
    fiber.sibling = null;
    5 === fiber.tag && (alternate = fiber.stateNode, null !== alternate && detachDeletedInstance(alternate));
    fiber.stateNode = null;
    fiber.return = null;
    fiber.dependencies = null;
    fiber.memoizedProps = null;
    fiber.memoizedState = null;
    fiber.pendingProps = null;
    fiber.stateNode = null;
    fiber.updateQueue = null;
  }
  var hostParent = null, hostParentIsContainer = false;
  function recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, parent) {
    for (parent = parent.child; null !== parent; )
      commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, parent), parent = parent.sibling;
  }
  function commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, deletedFiber) {
    if (injectedHook && "function" === typeof injectedHook.onCommitFiberUnmount)
      try {
        injectedHook.onCommitFiberUnmount(rendererID, deletedFiber);
      } catch (err) {
      }
    switch (deletedFiber.tag) {
      case 26:
        offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
        recursivelyTraverseDeletionEffects(
          finishedRoot,
          nearestMountedAncestor,
          deletedFiber
        );
        deletedFiber.memoizedState ? deletedFiber.memoizedState.count-- : deletedFiber.stateNode && (deletedFiber = deletedFiber.stateNode, deletedFiber.parentNode.removeChild(deletedFiber));
        break;
      case 27:
        offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
        var prevHostParent = hostParent, prevHostParentIsContainer = hostParentIsContainer;
        isSingletonScope(deletedFiber.type) && (hostParent = deletedFiber.stateNode, hostParentIsContainer = false);
        recursivelyTraverseDeletionEffects(
          finishedRoot,
          nearestMountedAncestor,
          deletedFiber
        );
        releaseSingletonInstance(deletedFiber.stateNode);
        hostParent = prevHostParent;
        hostParentIsContainer = prevHostParentIsContainer;
        break;
      case 5:
        offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
      case 6:
        prevHostParent = hostParent;
        prevHostParentIsContainer = hostParentIsContainer;
        hostParent = null;
        recursivelyTraverseDeletionEffects(
          finishedRoot,
          nearestMountedAncestor,
          deletedFiber
        );
        hostParent = prevHostParent;
        hostParentIsContainer = prevHostParentIsContainer;
        if (null !== hostParent)
          if (hostParentIsContainer)
            try {
              (9 === hostParent.nodeType ? hostParent.body : "HTML" === hostParent.nodeName ? hostParent.ownerDocument.body : hostParent).removeChild(deletedFiber.stateNode);
            } catch (error) {
              captureCommitPhaseError(
                deletedFiber,
                nearestMountedAncestor,
                error
              );
            }
          else
            try {
              hostParent.removeChild(deletedFiber.stateNode);
            } catch (error) {
              captureCommitPhaseError(
                deletedFiber,
                nearestMountedAncestor,
                error
              );
            }
        break;
      case 18:
        null !== hostParent && (hostParentIsContainer ? (finishedRoot = hostParent, clearHydrationBoundary(
          9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot,
          deletedFiber.stateNode
        ), retryIfBlockedOn(finishedRoot)) : clearHydrationBoundary(hostParent, deletedFiber.stateNode));
        break;
      case 4:
        prevHostParent = hostParent;
        prevHostParentIsContainer = hostParentIsContainer;
        hostParent = deletedFiber.stateNode.containerInfo;
        hostParentIsContainer = true;
        recursivelyTraverseDeletionEffects(
          finishedRoot,
          nearestMountedAncestor,
          deletedFiber
        );
        hostParent = prevHostParent;
        hostParentIsContainer = prevHostParentIsContainer;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        commitHookEffectListUnmount(2, deletedFiber, nearestMountedAncestor);
        offscreenSubtreeWasHidden || commitHookEffectListUnmount(4, deletedFiber, nearestMountedAncestor);
        recursivelyTraverseDeletionEffects(
          finishedRoot,
          nearestMountedAncestor,
          deletedFiber
        );
        break;
      case 1:
        offscreenSubtreeWasHidden || (safelyDetachRef(deletedFiber, nearestMountedAncestor), prevHostParent = deletedFiber.stateNode, "function" === typeof prevHostParent.componentWillUnmount && safelyCallComponentWillUnmount(
          deletedFiber,
          nearestMountedAncestor,
          prevHostParent
        ));
        recursivelyTraverseDeletionEffects(
          finishedRoot,
          nearestMountedAncestor,
          deletedFiber
        );
        break;
      case 21:
        recursivelyTraverseDeletionEffects(
          finishedRoot,
          nearestMountedAncestor,
          deletedFiber
        );
        break;
      case 22:
        offscreenSubtreeWasHidden = (prevHostParent = offscreenSubtreeWasHidden) || null !== deletedFiber.memoizedState;
        recursivelyTraverseDeletionEffects(
          finishedRoot,
          nearestMountedAncestor,
          deletedFiber
        );
        offscreenSubtreeWasHidden = prevHostParent;
        break;
      default:
        recursivelyTraverseDeletionEffects(
          finishedRoot,
          nearestMountedAncestor,
          deletedFiber
        );
    }
  }
  function commitActivityHydrationCallbacks(finishedRoot, finishedWork) {
    if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot))) {
      finishedRoot = finishedRoot.dehydrated;
      try {
        retryIfBlockedOn(finishedRoot);
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
  }
  function commitSuspenseHydrationCallbacks(finishedRoot, finishedWork) {
    if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot))))
      try {
        retryIfBlockedOn(finishedRoot);
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
  }
  function getRetryCache(finishedWork) {
    switch (finishedWork.tag) {
      case 31:
      case 13:
      case 19:
        var retryCache = finishedWork.stateNode;
        null === retryCache && (retryCache = finishedWork.stateNode = new PossiblyWeakSet());
        return retryCache;
      case 22:
        return finishedWork = finishedWork.stateNode, retryCache = finishedWork._retryCache, null === retryCache && (retryCache = finishedWork._retryCache = new PossiblyWeakSet()), retryCache;
      default:
        throw Error(formatProdErrorMessage(435, finishedWork.tag));
    }
  }
  function attachSuspenseRetryListeners(finishedWork, wakeables) {
    var retryCache = getRetryCache(finishedWork);
    wakeables.forEach(function(wakeable) {
      if (!retryCache.has(wakeable)) {
        retryCache.add(wakeable);
        var retry = resolveRetryWakeable.bind(null, finishedWork, wakeable);
        wakeable.then(retry, retry);
      }
    });
  }
  function recursivelyTraverseMutationEffects(root$jscomp$0, parentFiber) {
    var deletions = parentFiber.deletions;
    if (null !== deletions)
      for (var i = 0; i < deletions.length; i++) {
        var childToDelete = deletions[i], root2 = root$jscomp$0, returnFiber = parentFiber, parent = returnFiber;
        a: for (; null !== parent; ) {
          switch (parent.tag) {
            case 27:
              if (isSingletonScope(parent.type)) {
                hostParent = parent.stateNode;
                hostParentIsContainer = false;
                break a;
              }
              break;
            case 5:
              hostParent = parent.stateNode;
              hostParentIsContainer = false;
              break a;
            case 3:
            case 4:
              hostParent = parent.stateNode.containerInfo;
              hostParentIsContainer = true;
              break a;
          }
          parent = parent.return;
        }
        if (null === hostParent) throw Error(formatProdErrorMessage(160));
        commitDeletionEffectsOnFiber(root2, returnFiber, childToDelete);
        hostParent = null;
        hostParentIsContainer = false;
        root2 = childToDelete.alternate;
        null !== root2 && (root2.return = null);
        childToDelete.return = null;
      }
    if (parentFiber.subtreeFlags & 13886)
      for (parentFiber = parentFiber.child; null !== parentFiber; )
        commitMutationEffectsOnFiber(parentFiber, root$jscomp$0), parentFiber = parentFiber.sibling;
  }
  var currentHoistableRoot = null;
  function commitMutationEffectsOnFiber(finishedWork, root2) {
    var current = finishedWork.alternate, flags = finishedWork.flags;
    switch (finishedWork.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        recursivelyTraverseMutationEffects(root2, finishedWork);
        commitReconciliationEffects(finishedWork);
        flags & 4 && (commitHookEffectListUnmount(3, finishedWork, finishedWork.return), commitHookEffectListMount(3, finishedWork), commitHookEffectListUnmount(5, finishedWork, finishedWork.return));
        break;
      case 1:
        recursivelyTraverseMutationEffects(root2, finishedWork);
        commitReconciliationEffects(finishedWork);
        flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
        flags & 64 && offscreenSubtreeIsHidden && (finishedWork = finishedWork.updateQueue, null !== finishedWork && (flags = finishedWork.callbacks, null !== flags && (current = finishedWork.shared.hiddenCallbacks, finishedWork.shared.hiddenCallbacks = null === current ? flags : current.concat(flags))));
        break;
      case 26:
        var hoistableRoot = currentHoistableRoot;
        recursivelyTraverseMutationEffects(root2, finishedWork);
        commitReconciliationEffects(finishedWork);
        flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
        if (flags & 4) {
          var currentResource = null !== current ? current.memoizedState : null;
          flags = finishedWork.memoizedState;
          if (null === current)
            if (null === flags)
              if (null === finishedWork.stateNode) {
                a: {
                  flags = finishedWork.type;
                  current = finishedWork.memoizedProps;
                  hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
                  b: switch (flags) {
                    case "title":
                      currentResource = hoistableRoot.getElementsByTagName("title")[0];
                      if (!currentResource || currentResource[internalHoistableMarker] || currentResource[internalInstanceKey] || "http://www.w3.org/2000/svg" === currentResource.namespaceURI || currentResource.hasAttribute("itemprop"))
                        currentResource = hoistableRoot.createElement(flags), hoistableRoot.head.insertBefore(
                          currentResource,
                          hoistableRoot.querySelector("head > title")
                        );
                      setInitialProperties(currentResource, flags, current);
                      currentResource[internalInstanceKey] = finishedWork;
                      markNodeAsHoistable(currentResource);
                      flags = currentResource;
                      break a;
                    case "link":
                      var maybeNodes = getHydratableHoistableCache(
                        "link",
                        "href",
                        hoistableRoot
                      ).get(flags + (current.href || ""));
                      if (maybeNodes) {
                        for (var i = 0; i < maybeNodes.length; i++)
                          if (currentResource = maybeNodes[i], currentResource.getAttribute("href") === (null == current.href || "" === current.href ? null : current.href) && currentResource.getAttribute("rel") === (null == current.rel ? null : current.rel) && currentResource.getAttribute("title") === (null == current.title ? null : current.title) && currentResource.getAttribute("crossorigin") === (null == current.crossOrigin ? null : current.crossOrigin)) {
                            maybeNodes.splice(i, 1);
                            break b;
                          }
                      }
                      currentResource = hoistableRoot.createElement(flags);
                      setInitialProperties(currentResource, flags, current);
                      hoistableRoot.head.appendChild(currentResource);
                      break;
                    case "meta":
                      if (maybeNodes = getHydratableHoistableCache(
                        "meta",
                        "content",
                        hoistableRoot
                      ).get(flags + (current.content || ""))) {
                        for (i = 0; i < maybeNodes.length; i++)
                          if (currentResource = maybeNodes[i], currentResource.getAttribute("content") === (null == current.content ? null : "" + current.content) && currentResource.getAttribute("name") === (null == current.name ? null : current.name) && currentResource.getAttribute("property") === (null == current.property ? null : current.property) && currentResource.getAttribute("http-equiv") === (null == current.httpEquiv ? null : current.httpEquiv) && currentResource.getAttribute("charset") === (null == current.charSet ? null : current.charSet)) {
                            maybeNodes.splice(i, 1);
                            break b;
                          }
                      }
                      currentResource = hoistableRoot.createElement(flags);
                      setInitialProperties(currentResource, flags, current);
                      hoistableRoot.head.appendChild(currentResource);
                      break;
                    default:
                      throw Error(formatProdErrorMessage(468, flags));
                  }
                  currentResource[internalInstanceKey] = finishedWork;
                  markNodeAsHoistable(currentResource);
                  flags = currentResource;
                }
                finishedWork.stateNode = flags;
              } else
                mountHoistable(
                  hoistableRoot,
                  finishedWork.type,
                  finishedWork.stateNode
                );
            else
              finishedWork.stateNode = acquireResource(
                hoistableRoot,
                flags,
                finishedWork.memoizedProps
              );
          else
            currentResource !== flags ? (null === currentResource ? null !== current.stateNode && (current = current.stateNode, current.parentNode.removeChild(current)) : currentResource.count--, null === flags ? mountHoistable(
              hoistableRoot,
              finishedWork.type,
              finishedWork.stateNode
            ) : acquireResource(
              hoistableRoot,
              flags,
              finishedWork.memoizedProps
            )) : null === flags && null !== finishedWork.stateNode && commitHostUpdate(
              finishedWork,
              finishedWork.memoizedProps,
              current.memoizedProps
            );
        }
        break;
      case 27:
        recursivelyTraverseMutationEffects(root2, finishedWork);
        commitReconciliationEffects(finishedWork);
        flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
        null !== current && flags & 4 && commitHostUpdate(
          finishedWork,
          finishedWork.memoizedProps,
          current.memoizedProps
        );
        break;
      case 5:
        recursivelyTraverseMutationEffects(root2, finishedWork);
        commitReconciliationEffects(finishedWork);
        flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
        if (finishedWork.flags & 32) {
          hoistableRoot = finishedWork.stateNode;
          try {
            setTextContent(hoistableRoot, "");
          } catch (error) {
            captureCommitPhaseError(finishedWork, finishedWork.return, error);
          }
        }
        flags & 4 && null != finishedWork.stateNode && (hoistableRoot = finishedWork.memoizedProps, commitHostUpdate(
          finishedWork,
          hoistableRoot,
          null !== current ? current.memoizedProps : hoistableRoot
        ));
        flags & 1024 && (needsFormReset = true);
        break;
      case 6:
        recursivelyTraverseMutationEffects(root2, finishedWork);
        commitReconciliationEffects(finishedWork);
        if (flags & 4) {
          if (null === finishedWork.stateNode)
            throw Error(formatProdErrorMessage(162));
          flags = finishedWork.memoizedProps;
          current = finishedWork.stateNode;
          try {
            current.nodeValue = flags;
          } catch (error) {
            captureCommitPhaseError(finishedWork, finishedWork.return, error);
          }
        }
        break;
      case 3:
        tagCaches = null;
        hoistableRoot = currentHoistableRoot;
        currentHoistableRoot = getHoistableRoot(root2.containerInfo);
        recursivelyTraverseMutationEffects(root2, finishedWork);
        currentHoistableRoot = hoistableRoot;
        commitReconciliationEffects(finishedWork);
        if (flags & 4 && null !== current && current.memoizedState.isDehydrated)
          try {
            retryIfBlockedOn(root2.containerInfo);
          } catch (error) {
            captureCommitPhaseError(finishedWork, finishedWork.return, error);
          }
        needsFormReset && (needsFormReset = false, recursivelyResetForms(finishedWork));
        break;
      case 4:
        flags = currentHoistableRoot;
        currentHoistableRoot = getHoistableRoot(
          finishedWork.stateNode.containerInfo
        );
        recursivelyTraverseMutationEffects(root2, finishedWork);
        commitReconciliationEffects(finishedWork);
        currentHoistableRoot = flags;
        break;
      case 12:
        recursivelyTraverseMutationEffects(root2, finishedWork);
        commitReconciliationEffects(finishedWork);
        break;
      case 31:
        recursivelyTraverseMutationEffects(root2, finishedWork);
        commitReconciliationEffects(finishedWork);
        flags & 4 && (flags = finishedWork.updateQueue, null !== flags && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, flags)));
        break;
      case 13:
        recursivelyTraverseMutationEffects(root2, finishedWork);
        commitReconciliationEffects(finishedWork);
        finishedWork.child.flags & 8192 && null !== finishedWork.memoizedState !== (null !== current && null !== current.memoizedState) && (globalMostRecentFallbackTime = now());
        flags & 4 && (flags = finishedWork.updateQueue, null !== flags && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, flags)));
        break;
      case 22:
        hoistableRoot = null !== finishedWork.memoizedState;
        var wasHidden = null !== current && null !== current.memoizedState, prevOffscreenSubtreeIsHidden = offscreenSubtreeIsHidden, prevOffscreenSubtreeWasHidden = offscreenSubtreeWasHidden;
        offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden || hoistableRoot;
        offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden || wasHidden;
        recursivelyTraverseMutationEffects(root2, finishedWork);
        offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden;
        offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden;
        commitReconciliationEffects(finishedWork);
        if (flags & 8192)
          a: for (root2 = finishedWork.stateNode, root2._visibility = hoistableRoot ? root2._visibility & -2 : root2._visibility | 1, hoistableRoot && (null === current || wasHidden || offscreenSubtreeIsHidden || offscreenSubtreeWasHidden || recursivelyTraverseDisappearLayoutEffects(finishedWork)), current = null, root2 = finishedWork; ; ) {
            if (5 === root2.tag || 26 === root2.tag) {
              if (null === current) {
                wasHidden = current = root2;
                try {
                  if (currentResource = wasHidden.stateNode, hoistableRoot)
                    maybeNodes = currentResource.style, "function" === typeof maybeNodes.setProperty ? maybeNodes.setProperty("display", "none", "important") : maybeNodes.display = "none";
                  else {
                    i = wasHidden.stateNode;
                    var styleProp = wasHidden.memoizedProps.style, display = void 0 !== styleProp && null !== styleProp && styleProp.hasOwnProperty("display") ? styleProp.display : null;
                    i.style.display = null == display || "boolean" === typeof display ? "" : ("" + display).trim();
                  }
                } catch (error) {
                  captureCommitPhaseError(wasHidden, wasHidden.return, error);
                }
              }
            } else if (6 === root2.tag) {
              if (null === current) {
                wasHidden = root2;
                try {
                  wasHidden.stateNode.nodeValue = hoistableRoot ? "" : wasHidden.memoizedProps;
                } catch (error) {
                  captureCommitPhaseError(wasHidden, wasHidden.return, error);
                }
              }
            } else if (18 === root2.tag) {
              if (null === current) {
                wasHidden = root2;
                try {
                  var instance = wasHidden.stateNode;
                  hoistableRoot ? hideOrUnhideDehydratedBoundary(instance, true) : hideOrUnhideDehydratedBoundary(wasHidden.stateNode, false);
                } catch (error) {
                  captureCommitPhaseError(wasHidden, wasHidden.return, error);
                }
              }
            } else if ((22 !== root2.tag && 23 !== root2.tag || null === root2.memoizedState || root2 === finishedWork) && null !== root2.child) {
              root2.child.return = root2;
              root2 = root2.child;
              continue;
            }
            if (root2 === finishedWork) break a;
            for (; null === root2.sibling; ) {
              if (null === root2.return || root2.return === finishedWork) break a;
              current === root2 && (current = null);
              root2 = root2.return;
            }
            current === root2 && (current = null);
            root2.sibling.return = root2.return;
            root2 = root2.sibling;
          }
        flags & 4 && (flags = finishedWork.updateQueue, null !== flags && (current = flags.retryQueue, null !== current && (flags.retryQueue = null, attachSuspenseRetryListeners(finishedWork, current))));
        break;
      case 19:
        recursivelyTraverseMutationEffects(root2, finishedWork);
        commitReconciliationEffects(finishedWork);
        flags & 4 && (flags = finishedWork.updateQueue, null !== flags && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, flags)));
        break;
      case 30:
        break;
      case 21:
        break;
      default:
        recursivelyTraverseMutationEffects(root2, finishedWork), commitReconciliationEffects(finishedWork);
    }
  }
  function commitReconciliationEffects(finishedWork) {
    var flags = finishedWork.flags;
    if (flags & 2) {
      try {
        for (var hostParentFiber, parentFiber = finishedWork.return; null !== parentFiber; ) {
          if (isHostParent(parentFiber)) {
            hostParentFiber = parentFiber;
            break;
          }
          parentFiber = parentFiber.return;
        }
        if (null == hostParentFiber) throw Error(formatProdErrorMessage(160));
        switch (hostParentFiber.tag) {
          case 27:
            var parent = hostParentFiber.stateNode, before = getHostSibling(finishedWork);
            insertOrAppendPlacementNode(finishedWork, before, parent);
            break;
          case 5:
            var parent$141 = hostParentFiber.stateNode;
            hostParentFiber.flags & 32 && (setTextContent(parent$141, ""), hostParentFiber.flags &= -33);
            var before$142 = getHostSibling(finishedWork);
            insertOrAppendPlacementNode(finishedWork, before$142, parent$141);
            break;
          case 3:
          case 4:
            var parent$143 = hostParentFiber.stateNode.containerInfo, before$144 = getHostSibling(finishedWork);
            insertOrAppendPlacementNodeIntoContainer(
              finishedWork,
              before$144,
              parent$143
            );
            break;
          default:
            throw Error(formatProdErrorMessage(161));
        }
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
      finishedWork.flags &= -3;
    }
    flags & 4096 && (finishedWork.flags &= -4097);
  }
  function recursivelyResetForms(parentFiber) {
    if (parentFiber.subtreeFlags & 1024)
      for (parentFiber = parentFiber.child; null !== parentFiber; ) {
        var fiber = parentFiber;
        recursivelyResetForms(fiber);
        5 === fiber.tag && fiber.flags & 1024 && fiber.stateNode.reset();
        parentFiber = parentFiber.sibling;
      }
  }
  function recursivelyTraverseLayoutEffects(root2, parentFiber) {
    if (parentFiber.subtreeFlags & 8772)
      for (parentFiber = parentFiber.child; null !== parentFiber; )
        commitLayoutEffectOnFiber(root2, parentFiber.alternate, parentFiber), parentFiber = parentFiber.sibling;
  }
  function recursivelyTraverseDisappearLayoutEffects(parentFiber) {
    for (parentFiber = parentFiber.child; null !== parentFiber; ) {
      var finishedWork = parentFiber;
      switch (finishedWork.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          commitHookEffectListUnmount(4, finishedWork, finishedWork.return);
          recursivelyTraverseDisappearLayoutEffects(finishedWork);
          break;
        case 1:
          safelyDetachRef(finishedWork, finishedWork.return);
          var instance = finishedWork.stateNode;
          "function" === typeof instance.componentWillUnmount && safelyCallComponentWillUnmount(
            finishedWork,
            finishedWork.return,
            instance
          );
          recursivelyTraverseDisappearLayoutEffects(finishedWork);
          break;
        case 27:
          releaseSingletonInstance(finishedWork.stateNode);
        case 26:
        case 5:
          safelyDetachRef(finishedWork, finishedWork.return);
          recursivelyTraverseDisappearLayoutEffects(finishedWork);
          break;
        case 22:
          null === finishedWork.memoizedState && recursivelyTraverseDisappearLayoutEffects(finishedWork);
          break;
        case 30:
          recursivelyTraverseDisappearLayoutEffects(finishedWork);
          break;
        default:
          recursivelyTraverseDisappearLayoutEffects(finishedWork);
      }
      parentFiber = parentFiber.sibling;
    }
  }
  function recursivelyTraverseReappearLayoutEffects(finishedRoot$jscomp$0, parentFiber, includeWorkInProgressEffects) {
    includeWorkInProgressEffects = includeWorkInProgressEffects && 0 !== (parentFiber.subtreeFlags & 8772);
    for (parentFiber = parentFiber.child; null !== parentFiber; ) {
      var current = parentFiber.alternate, finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags;
      switch (finishedWork.tag) {
        case 0:
        case 11:
        case 15:
          recursivelyTraverseReappearLayoutEffects(
            finishedRoot,
            finishedWork,
            includeWorkInProgressEffects
          );
          commitHookEffectListMount(4, finishedWork);
          break;
        case 1:
          recursivelyTraverseReappearLayoutEffects(
            finishedRoot,
            finishedWork,
            includeWorkInProgressEffects
          );
          current = finishedWork;
          finishedRoot = current.stateNode;
          if ("function" === typeof finishedRoot.componentDidMount)
            try {
              finishedRoot.componentDidMount();
            } catch (error) {
              captureCommitPhaseError(current, current.return, error);
            }
          current = finishedWork;
          finishedRoot = current.updateQueue;
          if (null !== finishedRoot) {
            var instance = current.stateNode;
            try {
              var hiddenCallbacks = finishedRoot.shared.hiddenCallbacks;
              if (null !== hiddenCallbacks)
                for (finishedRoot.shared.hiddenCallbacks = null, finishedRoot = 0; finishedRoot < hiddenCallbacks.length; finishedRoot++)
                  callCallback(hiddenCallbacks[finishedRoot], instance);
            } catch (error) {
              captureCommitPhaseError(current, current.return, error);
            }
          }
          includeWorkInProgressEffects && flags & 64 && commitClassCallbacks(finishedWork);
          safelyAttachRef(finishedWork, finishedWork.return);
          break;
        case 27:
          commitHostSingletonAcquisition(finishedWork);
        case 26:
        case 5:
          recursivelyTraverseReappearLayoutEffects(
            finishedRoot,
            finishedWork,
            includeWorkInProgressEffects
          );
          includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
          safelyAttachRef(finishedWork, finishedWork.return);
          break;
        case 12:
          recursivelyTraverseReappearLayoutEffects(
            finishedRoot,
            finishedWork,
            includeWorkInProgressEffects
          );
          break;
        case 31:
          recursivelyTraverseReappearLayoutEffects(
            finishedRoot,
            finishedWork,
            includeWorkInProgressEffects
          );
          includeWorkInProgressEffects && flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
          break;
        case 13:
          recursivelyTraverseReappearLayoutEffects(
            finishedRoot,
            finishedWork,
            includeWorkInProgressEffects
          );
          includeWorkInProgressEffects && flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
          break;
        case 22:
          null === finishedWork.memoizedState && recursivelyTraverseReappearLayoutEffects(
            finishedRoot,
            finishedWork,
            includeWorkInProgressEffects
          );
          safelyAttachRef(finishedWork, finishedWork.return);
          break;
        case 30:
          break;
        default:
          recursivelyTraverseReappearLayoutEffects(
            finishedRoot,
            finishedWork,
            includeWorkInProgressEffects
          );
      }
      parentFiber = parentFiber.sibling;
    }
  }
  function commitOffscreenPassiveMountEffects(current, finishedWork) {
    var previousCache = null;
    null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (previousCache = current.memoizedState.cachePool.pool);
    current = null;
    null !== finishedWork.memoizedState && null !== finishedWork.memoizedState.cachePool && (current = finishedWork.memoizedState.cachePool.pool);
    current !== previousCache && (null != current && current.refCount++, null != previousCache && releaseCache(previousCache));
  }
  function commitCachePassiveMountEffect(current, finishedWork) {
    current = null;
    null !== finishedWork.alternate && (current = finishedWork.alternate.memoizedState.cache);
    finishedWork = finishedWork.memoizedState.cache;
    finishedWork !== current && (finishedWork.refCount++, null != current && releaseCache(current));
  }
  function recursivelyTraversePassiveMountEffects(root2, parentFiber, committedLanes, committedTransitions) {
    if (parentFiber.subtreeFlags & 10256)
      for (parentFiber = parentFiber.child; null !== parentFiber; )
        commitPassiveMountOnFiber(
          root2,
          parentFiber,
          committedLanes,
          committedTransitions
        ), parentFiber = parentFiber.sibling;
  }
  function commitPassiveMountOnFiber(finishedRoot, finishedWork, committedLanes, committedTransitions) {
    var flags = finishedWork.flags;
    switch (finishedWork.tag) {
      case 0:
      case 11:
      case 15:
        recursivelyTraversePassiveMountEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions
        );
        flags & 2048 && commitHookEffectListMount(9, finishedWork);
        break;
      case 1:
        recursivelyTraversePassiveMountEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions
        );
        break;
      case 3:
        recursivelyTraversePassiveMountEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions
        );
        flags & 2048 && (finishedRoot = null, null !== finishedWork.alternate && (finishedRoot = finishedWork.alternate.memoizedState.cache), finishedWork = finishedWork.memoizedState.cache, finishedWork !== finishedRoot && (finishedWork.refCount++, null != finishedRoot && releaseCache(finishedRoot)));
        break;
      case 12:
        if (flags & 2048) {
          recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          );
          finishedRoot = finishedWork.stateNode;
          try {
            var _finishedWork$memoize2 = finishedWork.memoizedProps, id = _finishedWork$memoize2.id, onPostCommit = _finishedWork$memoize2.onPostCommit;
            "function" === typeof onPostCommit && onPostCommit(
              id,
              null === finishedWork.alternate ? "mount" : "update",
              finishedRoot.passiveEffectDuration,
              -0
            );
          } catch (error) {
            captureCommitPhaseError(finishedWork, finishedWork.return, error);
          }
        } else
          recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          );
        break;
      case 31:
        recursivelyTraversePassiveMountEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions
        );
        break;
      case 13:
        recursivelyTraversePassiveMountEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions
        );
        break;
      case 23:
        break;
      case 22:
        _finishedWork$memoize2 = finishedWork.stateNode;
        id = finishedWork.alternate;
        null !== finishedWork.memoizedState ? _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions
        ) : recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork) : _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions
        ) : (_finishedWork$memoize2._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions,
          0 !== (finishedWork.subtreeFlags & 10256) || false
        ));
        flags & 2048 && commitOffscreenPassiveMountEffects(id, finishedWork);
        break;
      case 24:
        recursivelyTraversePassiveMountEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions
        );
        flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
        break;
      default:
        recursivelyTraversePassiveMountEffects(
          finishedRoot,
          finishedWork,
          committedLanes,
          committedTransitions
        );
    }
  }
  function recursivelyTraverseReconnectPassiveEffects(finishedRoot$jscomp$0, parentFiber, committedLanes$jscomp$0, committedTransitions$jscomp$0, includeWorkInProgressEffects) {
    includeWorkInProgressEffects = includeWorkInProgressEffects && (0 !== (parentFiber.subtreeFlags & 10256) || false);
    for (parentFiber = parentFiber.child; null !== parentFiber; ) {
      var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, committedLanes = committedLanes$jscomp$0, committedTransitions = committedTransitions$jscomp$0, flags = finishedWork.flags;
      switch (finishedWork.tag) {
        case 0:
        case 11:
        case 15:
          recursivelyTraverseReconnectPassiveEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions,
            includeWorkInProgressEffects
          );
          commitHookEffectListMount(8, finishedWork);
          break;
        case 23:
          break;
        case 22:
          var instance = finishedWork.stateNode;
          null !== finishedWork.memoizedState ? instance._visibility & 2 ? recursivelyTraverseReconnectPassiveEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions,
            includeWorkInProgressEffects
          ) : recursivelyTraverseAtomicPassiveEffects(
            finishedRoot,
            finishedWork
          ) : (instance._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions,
            includeWorkInProgressEffects
          ));
          includeWorkInProgressEffects && flags & 2048 && commitOffscreenPassiveMountEffects(
            finishedWork.alternate,
            finishedWork
          );
          break;
        case 24:
          recursivelyTraverseReconnectPassiveEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions,
            includeWorkInProgressEffects
          );
          includeWorkInProgressEffects && flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
          break;
        default:
          recursivelyTraverseReconnectPassiveEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions,
            includeWorkInProgressEffects
          );
      }
      parentFiber = parentFiber.sibling;
    }
  }
  function recursivelyTraverseAtomicPassiveEffects(finishedRoot$jscomp$0, parentFiber) {
    if (parentFiber.subtreeFlags & 10256)
      for (parentFiber = parentFiber.child; null !== parentFiber; ) {
        var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags;
        switch (finishedWork.tag) {
          case 22:
            recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
            flags & 2048 && commitOffscreenPassiveMountEffects(
              finishedWork.alternate,
              finishedWork
            );
            break;
          case 24:
            recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
            flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
            break;
          default:
            recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
        }
        parentFiber = parentFiber.sibling;
      }
  }
  var suspenseyCommitFlag = 8192;
  function recursivelyAccumulateSuspenseyCommit(parentFiber, committedLanes, suspendedState) {
    if (parentFiber.subtreeFlags & suspenseyCommitFlag)
      for (parentFiber = parentFiber.child; null !== parentFiber; )
        accumulateSuspenseyCommitOnFiber(
          parentFiber,
          committedLanes,
          suspendedState
        ), parentFiber = parentFiber.sibling;
  }
  function accumulateSuspenseyCommitOnFiber(fiber, committedLanes, suspendedState) {
    switch (fiber.tag) {
      case 26:
        recursivelyAccumulateSuspenseyCommit(
          fiber,
          committedLanes,
          suspendedState
        );
        fiber.flags & suspenseyCommitFlag && null !== fiber.memoizedState && suspendResource(
          suspendedState,
          currentHoistableRoot,
          fiber.memoizedState,
          fiber.memoizedProps
        );
        break;
      case 5:
        recursivelyAccumulateSuspenseyCommit(
          fiber,
          committedLanes,
          suspendedState
        );
        break;
      case 3:
      case 4:
        var previousHoistableRoot = currentHoistableRoot;
        currentHoistableRoot = getHoistableRoot(fiber.stateNode.containerInfo);
        recursivelyAccumulateSuspenseyCommit(
          fiber,
          committedLanes,
          suspendedState
        );
        currentHoistableRoot = previousHoistableRoot;
        break;
      case 22:
        null === fiber.memoizedState && (previousHoistableRoot = fiber.alternate, null !== previousHoistableRoot && null !== previousHoistableRoot.memoizedState ? (previousHoistableRoot = suspenseyCommitFlag, suspenseyCommitFlag = 16777216, recursivelyAccumulateSuspenseyCommit(
          fiber,
          committedLanes,
          suspendedState
        ), suspenseyCommitFlag = previousHoistableRoot) : recursivelyAccumulateSuspenseyCommit(
          fiber,
          committedLanes,
          suspendedState
        ));
        break;
      default:
        recursivelyAccumulateSuspenseyCommit(
          fiber,
          committedLanes,
          suspendedState
        );
    }
  }
  function detachAlternateSiblings(parentFiber) {
    var previousFiber = parentFiber.alternate;
    if (null !== previousFiber && (parentFiber = previousFiber.child, null !== parentFiber)) {
      previousFiber.child = null;
      do
        previousFiber = parentFiber.sibling, parentFiber.sibling = null, parentFiber = previousFiber;
      while (null !== parentFiber);
    }
  }
  function recursivelyTraversePassiveUnmountEffects(parentFiber) {
    var deletions = parentFiber.deletions;
    if (0 !== (parentFiber.flags & 16)) {
      if (null !== deletions)
        for (var i = 0; i < deletions.length; i++) {
          var childToDelete = deletions[i];
          nextEffect = childToDelete;
          commitPassiveUnmountEffectsInsideOfDeletedTree_begin(
            childToDelete,
            parentFiber
          );
        }
      detachAlternateSiblings(parentFiber);
    }
    if (parentFiber.subtreeFlags & 10256)
      for (parentFiber = parentFiber.child; null !== parentFiber; )
        commitPassiveUnmountOnFiber(parentFiber), parentFiber = parentFiber.sibling;
  }
  function commitPassiveUnmountOnFiber(finishedWork) {
    switch (finishedWork.tag) {
      case 0:
      case 11:
      case 15:
        recursivelyTraversePassiveUnmountEffects(finishedWork);
        finishedWork.flags & 2048 && commitHookEffectListUnmount(9, finishedWork, finishedWork.return);
        break;
      case 3:
        recursivelyTraversePassiveUnmountEffects(finishedWork);
        break;
      case 12:
        recursivelyTraversePassiveUnmountEffects(finishedWork);
        break;
      case 22:
        var instance = finishedWork.stateNode;
        null !== finishedWork.memoizedState && instance._visibility & 2 && (null === finishedWork.return || 13 !== finishedWork.return.tag) ? (instance._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(finishedWork)) : recursivelyTraversePassiveUnmountEffects(finishedWork);
        break;
      default:
        recursivelyTraversePassiveUnmountEffects(finishedWork);
    }
  }
  function recursivelyTraverseDisconnectPassiveEffects(parentFiber) {
    var deletions = parentFiber.deletions;
    if (0 !== (parentFiber.flags & 16)) {
      if (null !== deletions)
        for (var i = 0; i < deletions.length; i++) {
          var childToDelete = deletions[i];
          nextEffect = childToDelete;
          commitPassiveUnmountEffectsInsideOfDeletedTree_begin(
            childToDelete,
            parentFiber
          );
        }
      detachAlternateSiblings(parentFiber);
    }
    for (parentFiber = parentFiber.child; null !== parentFiber; ) {
      deletions = parentFiber;
      switch (deletions.tag) {
        case 0:
        case 11:
        case 15:
          commitHookEffectListUnmount(8, deletions, deletions.return);
          recursivelyTraverseDisconnectPassiveEffects(deletions);
          break;
        case 22:
          i = deletions.stateNode;
          i._visibility & 2 && (i._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(deletions));
          break;
        default:
          recursivelyTraverseDisconnectPassiveEffects(deletions);
      }
      parentFiber = parentFiber.sibling;
    }
  }
  function commitPassiveUnmountEffectsInsideOfDeletedTree_begin(deletedSubtreeRoot, nearestMountedAncestor) {
    for (; null !== nextEffect; ) {
      var fiber = nextEffect;
      switch (fiber.tag) {
        case 0:
        case 11:
        case 15:
          commitHookEffectListUnmount(8, fiber, nearestMountedAncestor);
          break;
        case 23:
        case 22:
          if (null !== fiber.memoizedState && null !== fiber.memoizedState.cachePool) {
            var cache = fiber.memoizedState.cachePool.pool;
            null != cache && cache.refCount++;
          }
          break;
        case 24:
          releaseCache(fiber.memoizedState.cache);
      }
      cache = fiber.child;
      if (null !== cache) cache.return = fiber, nextEffect = cache;
      else
        a: for (fiber = deletedSubtreeRoot; null !== nextEffect; ) {
          cache = nextEffect;
          var sibling = cache.sibling, returnFiber = cache.return;
          detachFiberAfterEffects(cache);
          if (cache === fiber) {
            nextEffect = null;
            break a;
          }
          if (null !== sibling) {
            sibling.return = returnFiber;
            nextEffect = sibling;
            break a;
          }
          nextEffect = returnFiber;
        }
    }
  }
  var DefaultAsyncDispatcher = {
    getCacheForType: function(resourceType) {
      var cache = readContext(CacheContext), cacheForType = cache.data.get(resourceType);
      void 0 === cacheForType && (cacheForType = resourceType(), cache.data.set(resourceType, cacheForType));
      return cacheForType;
    },
    cacheSignal: function() {
      return readContext(CacheContext).controller.signal;
    }
  }, PossiblyWeakMap = "function" === typeof WeakMap ? WeakMap : Map, executionContext = 0, workInProgressRoot = null, workInProgress = null, workInProgressRootRenderLanes = 0, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, workInProgressRootDidSkipSuspendedSiblings = false, workInProgressRootIsPrerendering = false, workInProgressRootDidAttachPingListener = false, entangledRenderLanes = 0, workInProgressRootExitStatus = 0, workInProgressRootSkippedLanes = 0, workInProgressRootInterleavedUpdatedLanes = 0, workInProgressRootPingedLanes = 0, workInProgressDeferredLane = 0, workInProgressSuspendedRetryLanes = 0, workInProgressRootConcurrentErrors = null, workInProgressRootRecoverableErrors = null, workInProgressRootDidIncludeRecursiveRenderUpdate = false, globalMostRecentFallbackTime = 0, globalMostRecentTransitionTime = 0, workInProgressRootRenderTargetTime = Infinity, workInProgressTransitions = null, legacyErrorBoundariesThatAlreadyFailed = null, pendingEffectsStatus = 0, pendingEffectsRoot = null, pendingFinishedWork = null, pendingEffectsLanes = 0, pendingEffectsRemainingLanes = 0, pendingPassiveTransitions = null, pendingRecoverableErrors = null, nestedUpdateCount = 0, rootWithNestedUpdates = null;
  function requestUpdateLane() {
    return 0 !== (executionContext & 2) && 0 !== workInProgressRootRenderLanes ? workInProgressRootRenderLanes & -workInProgressRootRenderLanes : null !== ReactSharedInternals.T ? requestTransitionLane() : resolveUpdatePriority();
  }
  function requestDeferredLane() {
    if (0 === workInProgressDeferredLane)
      if (0 === (workInProgressRootRenderLanes & 536870912) || isHydrating) {
        var lane = nextTransitionDeferredLane;
        nextTransitionDeferredLane <<= 1;
        0 === (nextTransitionDeferredLane & 3932160) && (nextTransitionDeferredLane = 262144);
        workInProgressDeferredLane = lane;
      } else workInProgressDeferredLane = 536870912;
    lane = suspenseHandlerStackCursor.current;
    null !== lane && (lane.flags |= 32);
    return workInProgressDeferredLane;
  }
  function scheduleUpdateOnFiber(root2, fiber, lane) {
    if (root2 === workInProgressRoot && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root2.cancelPendingCommit)
      prepareFreshStack(root2, 0), markRootSuspended(
        root2,
        workInProgressRootRenderLanes,
        workInProgressDeferredLane,
        false
      );
    markRootUpdated$1(root2, lane);
    if (0 === (executionContext & 2) || root2 !== workInProgressRoot)
      root2 === workInProgressRoot && (0 === (executionContext & 2) && (workInProgressRootInterleavedUpdatedLanes |= lane), 4 === workInProgressRootExitStatus && markRootSuspended(
        root2,
        workInProgressRootRenderLanes,
        workInProgressDeferredLane,
        false
      )), ensureRootIsScheduled(root2);
  }
  function performWorkOnRoot(root$jscomp$0, lanes, forceSync) {
    if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
    var shouldTimeSlice = !forceSync && 0 === (lanes & 127) && 0 === (lanes & root$jscomp$0.expiredLanes) || checkIfRootIsPrerendering(root$jscomp$0, lanes), exitStatus = shouldTimeSlice ? renderRootConcurrent(root$jscomp$0, lanes) : renderRootSync(root$jscomp$0, lanes, true), renderWasConcurrent = shouldTimeSlice;
    do {
      if (0 === exitStatus) {
        workInProgressRootIsPrerendering && !shouldTimeSlice && markRootSuspended(root$jscomp$0, lanes, 0, false);
        break;
      } else {
        forceSync = root$jscomp$0.current.alternate;
        if (renderWasConcurrent && !isRenderConsistentWithExternalStores(forceSync)) {
          exitStatus = renderRootSync(root$jscomp$0, lanes, false);
          renderWasConcurrent = false;
          continue;
        }
        if (2 === exitStatus) {
          renderWasConcurrent = lanes;
          if (root$jscomp$0.errorRecoveryDisabledLanes & renderWasConcurrent)
            var JSCompiler_inline_result = 0;
          else
            JSCompiler_inline_result = root$jscomp$0.pendingLanes & -536870913, JSCompiler_inline_result = 0 !== JSCompiler_inline_result ? JSCompiler_inline_result : JSCompiler_inline_result & 536870912 ? 536870912 : 0;
          if (0 !== JSCompiler_inline_result) {
            lanes = JSCompiler_inline_result;
            a: {
              var root2 = root$jscomp$0;
              exitStatus = workInProgressRootConcurrentErrors;
              var wasRootDehydrated = root2.current.memoizedState.isDehydrated;
              wasRootDehydrated && (prepareFreshStack(root2, JSCompiler_inline_result).flags |= 256);
              JSCompiler_inline_result = renderRootSync(
                root2,
                JSCompiler_inline_result,
                false
              );
              if (2 !== JSCompiler_inline_result) {
                if (workInProgressRootDidAttachPingListener && !wasRootDehydrated) {
                  root2.errorRecoveryDisabledLanes |= renderWasConcurrent;
                  workInProgressRootInterleavedUpdatedLanes |= renderWasConcurrent;
                  exitStatus = 4;
                  break a;
                }
                renderWasConcurrent = workInProgressRootRecoverableErrors;
                workInProgressRootRecoverableErrors = exitStatus;
                null !== renderWasConcurrent && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = renderWasConcurrent : workInProgressRootRecoverableErrors.push.apply(
                  workInProgressRootRecoverableErrors,
                  renderWasConcurrent
                ));
              }
              exitStatus = JSCompiler_inline_result;
            }
            renderWasConcurrent = false;
            if (2 !== exitStatus) continue;
          }
        }
        if (1 === exitStatus) {
          prepareFreshStack(root$jscomp$0, 0);
          markRootSuspended(root$jscomp$0, lanes, 0, true);
          break;
        }
        a: {
          shouldTimeSlice = root$jscomp$0;
          renderWasConcurrent = exitStatus;
          switch (renderWasConcurrent) {
            case 0:
            case 1:
              throw Error(formatProdErrorMessage(345));
            case 4:
              if ((lanes & 4194048) !== lanes) break;
            case 6:
              markRootSuspended(
                shouldTimeSlice,
                lanes,
                workInProgressDeferredLane,
                !workInProgressRootDidSkipSuspendedSiblings
              );
              break a;
            case 2:
              workInProgressRootRecoverableErrors = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(formatProdErrorMessage(329));
          }
          if ((lanes & 62914560) === lanes && (exitStatus = globalMostRecentFallbackTime + 300 - now(), 10 < exitStatus)) {
            markRootSuspended(
              shouldTimeSlice,
              lanes,
              workInProgressDeferredLane,
              !workInProgressRootDidSkipSuspendedSiblings
            );
            if (0 !== getNextLanes(shouldTimeSlice, 0, true)) break a;
            pendingEffectsLanes = lanes;
            shouldTimeSlice.timeoutHandle = scheduleTimeout(
              commitRootWhenReady.bind(
                null,
                shouldTimeSlice,
                forceSync,
                workInProgressRootRecoverableErrors,
                workInProgressTransitions,
                workInProgressRootDidIncludeRecursiveRenderUpdate,
                lanes,
                workInProgressDeferredLane,
                workInProgressRootInterleavedUpdatedLanes,
                workInProgressSuspendedRetryLanes,
                workInProgressRootDidSkipSuspendedSiblings,
                renderWasConcurrent,
                "Throttled",
                -0,
                0
              ),
              exitStatus
            );
            break a;
          }
          commitRootWhenReady(
            shouldTimeSlice,
            forceSync,
            workInProgressRootRecoverableErrors,
            workInProgressTransitions,
            workInProgressRootDidIncludeRecursiveRenderUpdate,
            lanes,
            workInProgressDeferredLane,
            workInProgressRootInterleavedUpdatedLanes,
            workInProgressSuspendedRetryLanes,
            workInProgressRootDidSkipSuspendedSiblings,
            renderWasConcurrent,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (1);
    ensureRootIsScheduled(root$jscomp$0);
  }
  function commitRootWhenReady(root2, finishedWork, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, completedRenderStartTime, completedRenderEndTime) {
    root2.timeoutHandle = -1;
    suspendedCommitReason = finishedWork.subtreeFlags;
    if (suspendedCommitReason & 8192 || 16785408 === (suspendedCommitReason & 16785408)) {
      suspendedCommitReason = {
        stylesheets: null,
        count: 0,
        imgCount: 0,
        imgBytes: 0,
        suspenseyImages: [],
        waitingForImages: true,
        waitingForViewTransition: false,
        unsuspend: noop$1
      };
      accumulateSuspenseyCommitOnFiber(
        finishedWork,
        lanes,
        suspendedCommitReason
      );
      var timeoutOffset = (lanes & 62914560) === lanes ? globalMostRecentFallbackTime - now() : (lanes & 4194048) === lanes ? globalMostRecentTransitionTime - now() : 0;
      timeoutOffset = waitForCommitToBeReady(
        suspendedCommitReason,
        timeoutOffset
      );
      if (null !== timeoutOffset) {
        pendingEffectsLanes = lanes;
        root2.cancelPendingCommit = timeoutOffset(
          commitRoot.bind(
            null,
            root2,
            finishedWork,
            lanes,
            recoverableErrors,
            transitions,
            didIncludeRenderPhaseUpdate,
            spawnedLane,
            updatedLanes,
            suspendedRetryLanes,
            exitStatus,
            suspendedCommitReason,
            null,
            completedRenderStartTime,
            completedRenderEndTime
          )
        );
        markRootSuspended(root2, lanes, spawnedLane, !didSkipSuspendedSiblings);
        return;
      }
    }
    commitRoot(
      root2,
      finishedWork,
      lanes,
      recoverableErrors,
      transitions,
      didIncludeRenderPhaseUpdate,
      spawnedLane,
      updatedLanes,
      suspendedRetryLanes
    );
  }
  function isRenderConsistentWithExternalStores(finishedWork) {
    for (var node = finishedWork; ; ) {
      var tag = node.tag;
      if ((0 === tag || 11 === tag || 15 === tag) && node.flags & 16384 && (tag = node.updateQueue, null !== tag && (tag = tag.stores, null !== tag)))
        for (var i = 0; i < tag.length; i++) {
          var check = tag[i], getSnapshot = check.getSnapshot;
          check = check.value;
          try {
            if (!objectIs(getSnapshot(), check)) return false;
          } catch (error) {
            return false;
          }
        }
      tag = node.child;
      if (node.subtreeFlags & 16384 && null !== tag)
        tag.return = node, node = tag;
      else {
        if (node === finishedWork) break;
        for (; null === node.sibling; ) {
          if (null === node.return || node.return === finishedWork) return true;
          node = node.return;
        }
        node.sibling.return = node.return;
        node = node.sibling;
      }
    }
    return true;
  }
  function markRootSuspended(root2, suspendedLanes, spawnedLane, didAttemptEntireTree) {
    suspendedLanes &= ~workInProgressRootPingedLanes;
    suspendedLanes &= ~workInProgressRootInterleavedUpdatedLanes;
    root2.suspendedLanes |= suspendedLanes;
    root2.pingedLanes &= ~suspendedLanes;
    didAttemptEntireTree && (root2.warmLanes |= suspendedLanes);
    didAttemptEntireTree = root2.expirationTimes;
    for (var lanes = suspendedLanes; 0 < lanes; ) {
      var index$6 = 31 - clz32(lanes), lane = 1 << index$6;
      didAttemptEntireTree[index$6] = -1;
      lanes &= ~lane;
    }
    0 !== spawnedLane && markSpawnedDeferredLane(root2, spawnedLane, suspendedLanes);
  }
  function flushSyncWork$1() {
    return 0 === (executionContext & 6) ? (flushSyncWorkAcrossRoots_impl(0), false) : true;
  }
  function resetWorkInProgressStack() {
    if (null !== workInProgress) {
      if (0 === workInProgressSuspendedReason)
        var interruptedWork = workInProgress.return;
      else
        interruptedWork = workInProgress, lastContextDependency = currentlyRenderingFiber$1 = null, resetHooksOnUnwind(interruptedWork), thenableState$1 = null, thenableIndexCounter$1 = 0, interruptedWork = workInProgress;
      for (; null !== interruptedWork; )
        unwindInterruptedWork(interruptedWork.alternate, interruptedWork), interruptedWork = interruptedWork.return;
      workInProgress = null;
    }
  }
  function prepareFreshStack(root2, lanes) {
    var timeoutHandle = root2.timeoutHandle;
    -1 !== timeoutHandle && (root2.timeoutHandle = -1, cancelTimeout(timeoutHandle));
    timeoutHandle = root2.cancelPendingCommit;
    null !== timeoutHandle && (root2.cancelPendingCommit = null, timeoutHandle());
    pendingEffectsLanes = 0;
    resetWorkInProgressStack();
    workInProgressRoot = root2;
    workInProgress = timeoutHandle = createWorkInProgress(root2.current, null);
    workInProgressRootRenderLanes = lanes;
    workInProgressSuspendedReason = 0;
    workInProgressThrownValue = null;
    workInProgressRootDidSkipSuspendedSiblings = false;
    workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root2, lanes);
    workInProgressRootDidAttachPingListener = false;
    workInProgressSuspendedRetryLanes = workInProgressDeferredLane = workInProgressRootPingedLanes = workInProgressRootInterleavedUpdatedLanes = workInProgressRootSkippedLanes = workInProgressRootExitStatus = 0;
    workInProgressRootRecoverableErrors = workInProgressRootConcurrentErrors = null;
    workInProgressRootDidIncludeRecursiveRenderUpdate = false;
    0 !== (lanes & 8) && (lanes |= lanes & 32);
    var allEntangledLanes = root2.entangledLanes;
    if (0 !== allEntangledLanes)
      for (root2 = root2.entanglements, allEntangledLanes &= lanes; 0 < allEntangledLanes; ) {
        var index$4 = 31 - clz32(allEntangledLanes), lane = 1 << index$4;
        lanes |= root2[index$4];
        allEntangledLanes &= ~lane;
      }
    entangledRenderLanes = lanes;
    finishQueueingConcurrentUpdates();
    return timeoutHandle;
  }
  function handleThrow(root2, thrownValue) {
    currentlyRenderingFiber = null;
    ReactSharedInternals.H = ContextOnlyDispatcher;
    thrownValue === SuspenseException || thrownValue === SuspenseActionException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 3) : thrownValue === SuspenseyCommitException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 4) : workInProgressSuspendedReason = thrownValue === SelectiveHydrationException ? 8 : null !== thrownValue && "object" === typeof thrownValue && "function" === typeof thrownValue.then ? 6 : 1;
    workInProgressThrownValue = thrownValue;
    null === workInProgress && (workInProgressRootExitStatus = 1, logUncaughtError(
      root2,
      createCapturedValueAtFiber(thrownValue, root2.current)
    ));
  }
  function shouldRemainOnPreviousScreen() {
    var handler = suspenseHandlerStackCursor.current;
    return null === handler ? true : (workInProgressRootRenderLanes & 4194048) === workInProgressRootRenderLanes ? null === shellBoundary ? true : false : (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes || 0 !== (workInProgressRootRenderLanes & 536870912) ? handler === shellBoundary : false;
  }
  function pushDispatcher() {
    var prevDispatcher = ReactSharedInternals.H;
    ReactSharedInternals.H = ContextOnlyDispatcher;
    return null === prevDispatcher ? ContextOnlyDispatcher : prevDispatcher;
  }
  function pushAsyncDispatcher() {
    var prevAsyncDispatcher = ReactSharedInternals.A;
    ReactSharedInternals.A = DefaultAsyncDispatcher;
    return prevAsyncDispatcher;
  }
  function renderDidSuspendDelayIfPossible() {
    workInProgressRootExitStatus = 4;
    workInProgressRootDidSkipSuspendedSiblings || (workInProgressRootRenderLanes & 4194048) !== workInProgressRootRenderLanes && null !== suspenseHandlerStackCursor.current || (workInProgressRootIsPrerendering = true);
    0 === (workInProgressRootSkippedLanes & 134217727) && 0 === (workInProgressRootInterleavedUpdatedLanes & 134217727) || null === workInProgressRoot || markRootSuspended(
      workInProgressRoot,
      workInProgressRootRenderLanes,
      workInProgressDeferredLane,
      false
    );
  }
  function renderRootSync(root2, lanes, shouldYieldForPrerendering) {
    var prevExecutionContext = executionContext;
    executionContext |= 2;
    var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
    if (workInProgressRoot !== root2 || workInProgressRootRenderLanes !== lanes)
      workInProgressTransitions = null, prepareFreshStack(root2, lanes);
    lanes = false;
    var exitStatus = workInProgressRootExitStatus;
    a: do
      try {
        if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
          var unitOfWork = workInProgress, thrownValue = workInProgressThrownValue;
          switch (workInProgressSuspendedReason) {
            case 8:
              resetWorkInProgressStack();
              exitStatus = 6;
              break a;
            case 3:
            case 2:
            case 9:
            case 6:
              null === suspenseHandlerStackCursor.current && (lanes = true);
              var reason = workInProgressSuspendedReason;
              workInProgressSuspendedReason = 0;
              workInProgressThrownValue = null;
              throwAndUnwindWorkLoop(root2, unitOfWork, thrownValue, reason);
              if (shouldYieldForPrerendering && workInProgressRootIsPrerendering) {
                exitStatus = 0;
                break a;
              }
              break;
            default:
              reason = workInProgressSuspendedReason, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root2, unitOfWork, thrownValue, reason);
          }
        }
        workLoopSync();
        exitStatus = workInProgressRootExitStatus;
        break;
      } catch (thrownValue$165) {
        handleThrow(root2, thrownValue$165);
      }
    while (1);
    lanes && root2.shellSuspendCounter++;
    lastContextDependency = currentlyRenderingFiber$1 = null;
    executionContext = prevExecutionContext;
    ReactSharedInternals.H = prevDispatcher;
    ReactSharedInternals.A = prevAsyncDispatcher;
    null === workInProgress && (workInProgressRoot = null, workInProgressRootRenderLanes = 0, finishQueueingConcurrentUpdates());
    return exitStatus;
  }
  function workLoopSync() {
    for (; null !== workInProgress; ) performUnitOfWork(workInProgress);
  }
  function renderRootConcurrent(root2, lanes) {
    var prevExecutionContext = executionContext;
    executionContext |= 2;
    var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
    workInProgressRoot !== root2 || workInProgressRootRenderLanes !== lanes ? (workInProgressTransitions = null, workInProgressRootRenderTargetTime = now() + 500, prepareFreshStack(root2, lanes)) : workInProgressRootIsPrerendering = checkIfRootIsPrerendering(
      root2,
      lanes
    );
    a: do
      try {
        if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
          lanes = workInProgress;
          var thrownValue = workInProgressThrownValue;
          b: switch (workInProgressSuspendedReason) {
            case 1:
              workInProgressSuspendedReason = 0;
              workInProgressThrownValue = null;
              throwAndUnwindWorkLoop(root2, lanes, thrownValue, 1);
              break;
            case 2:
            case 9:
              if (isThenableResolved(thrownValue)) {
                workInProgressSuspendedReason = 0;
                workInProgressThrownValue = null;
                replaySuspendedUnitOfWork(lanes);
                break;
              }
              lanes = function() {
                2 !== workInProgressSuspendedReason && 9 !== workInProgressSuspendedReason || workInProgressRoot !== root2 || (workInProgressSuspendedReason = 7);
                ensureRootIsScheduled(root2);
              };
              thrownValue.then(lanes, lanes);
              break a;
            case 3:
              workInProgressSuspendedReason = 7;
              break a;
            case 4:
              workInProgressSuspendedReason = 5;
              break a;
            case 7:
              isThenableResolved(thrownValue) ? (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, replaySuspendedUnitOfWork(lanes)) : (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root2, lanes, thrownValue, 7));
              break;
            case 5:
              var resource = null;
              switch (workInProgress.tag) {
                case 26:
                  resource = workInProgress.memoizedState;
                case 5:
                case 27:
                  var hostFiber = workInProgress;
                  if (resource ? preloadResource(resource) : hostFiber.stateNode.complete) {
                    workInProgressSuspendedReason = 0;
                    workInProgressThrownValue = null;
                    var sibling = hostFiber.sibling;
                    if (null !== sibling) workInProgress = sibling;
                    else {
                      var returnFiber = hostFiber.return;
                      null !== returnFiber ? (workInProgress = returnFiber, completeUnitOfWork(returnFiber)) : workInProgress = null;
                    }
                    break b;
                  }
              }
              workInProgressSuspendedReason = 0;
              workInProgressThrownValue = null;
              throwAndUnwindWorkLoop(root2, lanes, thrownValue, 5);
              break;
            case 6:
              workInProgressSuspendedReason = 0;
              workInProgressThrownValue = null;
              throwAndUnwindWorkLoop(root2, lanes, thrownValue, 6);
              break;
            case 8:
              resetWorkInProgressStack();
              workInProgressRootExitStatus = 6;
              break a;
            default:
              throw Error(formatProdErrorMessage(462));
          }
        }
        workLoopConcurrentByScheduler();
        break;
      } catch (thrownValue$167) {
        handleThrow(root2, thrownValue$167);
      }
    while (1);
    lastContextDependency = currentlyRenderingFiber$1 = null;
    ReactSharedInternals.H = prevDispatcher;
    ReactSharedInternals.A = prevAsyncDispatcher;
    executionContext = prevExecutionContext;
    if (null !== workInProgress) return 0;
    workInProgressRoot = null;
    workInProgressRootRenderLanes = 0;
    finishQueueingConcurrentUpdates();
    return workInProgressRootExitStatus;
  }
  function workLoopConcurrentByScheduler() {
    for (; null !== workInProgress && !shouldYield(); )
      performUnitOfWork(workInProgress);
  }
  function performUnitOfWork(unitOfWork) {
    var next = beginWork(unitOfWork.alternate, unitOfWork, entangledRenderLanes);
    unitOfWork.memoizedProps = unitOfWork.pendingProps;
    null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
  }
  function replaySuspendedUnitOfWork(unitOfWork) {
    var next = unitOfWork;
    var current = next.alternate;
    switch (next.tag) {
      case 15:
      case 0:
        next = replayFunctionComponent(
          current,
          next,
          next.pendingProps,
          next.type,
          void 0,
          workInProgressRootRenderLanes
        );
        break;
      case 11:
        next = replayFunctionComponent(
          current,
          next,
          next.pendingProps,
          next.type.render,
          next.ref,
          workInProgressRootRenderLanes
        );
        break;
      case 5:
        resetHooksOnUnwind(next);
      default:
        unwindInterruptedWork(current, next), next = workInProgress = resetWorkInProgress(next, entangledRenderLanes), next = beginWork(current, next, entangledRenderLanes);
    }
    unitOfWork.memoizedProps = unitOfWork.pendingProps;
    null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
  }
  function throwAndUnwindWorkLoop(root2, unitOfWork, thrownValue, suspendedReason) {
    lastContextDependency = currentlyRenderingFiber$1 = null;
    resetHooksOnUnwind(unitOfWork);
    thenableState$1 = null;
    thenableIndexCounter$1 = 0;
    var returnFiber = unitOfWork.return;
    try {
      if (throwException(
        root2,
        returnFiber,
        unitOfWork,
        thrownValue,
        workInProgressRootRenderLanes
      )) {
        workInProgressRootExitStatus = 1;
        logUncaughtError(
          root2,
          createCapturedValueAtFiber(thrownValue, root2.current)
        );
        workInProgress = null;
        return;
      }
    } catch (error) {
      if (null !== returnFiber) throw workInProgress = returnFiber, error;
      workInProgressRootExitStatus = 1;
      logUncaughtError(
        root2,
        createCapturedValueAtFiber(thrownValue, root2.current)
      );
      workInProgress = null;
      return;
    }
    if (unitOfWork.flags & 32768) {
      if (isHydrating || 1 === suspendedReason) root2 = true;
      else if (workInProgressRootIsPrerendering || 0 !== (workInProgressRootRenderLanes & 536870912))
        root2 = false;
      else if (workInProgressRootDidSkipSuspendedSiblings = root2 = true, 2 === suspendedReason || 9 === suspendedReason || 3 === suspendedReason || 6 === suspendedReason)
        suspendedReason = suspenseHandlerStackCursor.current, null !== suspendedReason && 13 === suspendedReason.tag && (suspendedReason.flags |= 16384);
      unwindUnitOfWork(unitOfWork, root2);
    } else completeUnitOfWork(unitOfWork);
  }
  function completeUnitOfWork(unitOfWork) {
    var completedWork = unitOfWork;
    do {
      if (0 !== (completedWork.flags & 32768)) {
        unwindUnitOfWork(
          completedWork,
          workInProgressRootDidSkipSuspendedSiblings
        );
        return;
      }
      unitOfWork = completedWork.return;
      var next = completeWork(
        completedWork.alternate,
        completedWork,
        entangledRenderLanes
      );
      if (null !== next) {
        workInProgress = next;
        return;
      }
      completedWork = completedWork.sibling;
      if (null !== completedWork) {
        workInProgress = completedWork;
        return;
      }
      workInProgress = completedWork = unitOfWork;
    } while (null !== completedWork);
    0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 5);
  }
  function unwindUnitOfWork(unitOfWork, skipSiblings) {
    do {
      var next = unwindWork(unitOfWork.alternate, unitOfWork);
      if (null !== next) {
        next.flags &= 32767;
        workInProgress = next;
        return;
      }
      next = unitOfWork.return;
      null !== next && (next.flags |= 32768, next.subtreeFlags = 0, next.deletions = null);
      if (!skipSiblings && (unitOfWork = unitOfWork.sibling, null !== unitOfWork)) {
        workInProgress = unitOfWork;
        return;
      }
      workInProgress = unitOfWork = next;
    } while (null !== unitOfWork);
    workInProgressRootExitStatus = 6;
    workInProgress = null;
  }
  function commitRoot(root2, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes) {
    root2.cancelPendingCommit = null;
    do
      flushPendingEffects();
    while (0 !== pendingEffectsStatus);
    if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
    if (null !== finishedWork) {
      if (finishedWork === root2.current) throw Error(formatProdErrorMessage(177));
      didIncludeRenderPhaseUpdate = finishedWork.lanes | finishedWork.childLanes;
      didIncludeRenderPhaseUpdate |= concurrentlyUpdatedLanes;
      markRootFinished(
        root2,
        lanes,
        didIncludeRenderPhaseUpdate,
        spawnedLane,
        updatedLanes,
        suspendedRetryLanes
      );
      root2 === workInProgressRoot && (workInProgress = workInProgressRoot = null, workInProgressRootRenderLanes = 0);
      pendingFinishedWork = finishedWork;
      pendingEffectsRoot = root2;
      pendingEffectsLanes = lanes;
      pendingEffectsRemainingLanes = didIncludeRenderPhaseUpdate;
      pendingPassiveTransitions = transitions;
      pendingRecoverableErrors = recoverableErrors;
      0 !== (finishedWork.subtreeFlags & 10256) || 0 !== (finishedWork.flags & 10256) ? (root2.callbackNode = null, root2.callbackPriority = 0, scheduleCallback$1(NormalPriority$1, function() {
        flushPassiveEffects();
        return null;
      })) : (root2.callbackNode = null, root2.callbackPriority = 0);
      recoverableErrors = 0 !== (finishedWork.flags & 13878);
      if (0 !== (finishedWork.subtreeFlags & 13878) || recoverableErrors) {
        recoverableErrors = ReactSharedInternals.T;
        ReactSharedInternals.T = null;
        transitions = ReactDOMSharedInternals.p;
        ReactDOMSharedInternals.p = 2;
        spawnedLane = executionContext;
        executionContext |= 4;
        try {
          commitBeforeMutationEffects(root2, finishedWork, lanes);
        } finally {
          executionContext = spawnedLane, ReactDOMSharedInternals.p = transitions, ReactSharedInternals.T = recoverableErrors;
        }
      }
      pendingEffectsStatus = 1;
      flushMutationEffects();
      flushLayoutEffects();
      flushSpawnedWork();
    }
  }
  function flushMutationEffects() {
    if (1 === pendingEffectsStatus) {
      pendingEffectsStatus = 0;
      var root2 = pendingEffectsRoot, finishedWork = pendingFinishedWork, rootMutationHasEffect = 0 !== (finishedWork.flags & 13878);
      if (0 !== (finishedWork.subtreeFlags & 13878) || rootMutationHasEffect) {
        rootMutationHasEffect = ReactSharedInternals.T;
        ReactSharedInternals.T = null;
        var previousPriority = ReactDOMSharedInternals.p;
        ReactDOMSharedInternals.p = 2;
        var prevExecutionContext = executionContext;
        executionContext |= 4;
        try {
          commitMutationEffectsOnFiber(finishedWork, root2);
          var priorSelectionInformation = selectionInformation, curFocusedElem = getActiveElementDeep(root2.containerInfo), priorFocusedElem = priorSelectionInformation.focusedElem, priorSelectionRange = priorSelectionInformation.selectionRange;
          if (curFocusedElem !== priorFocusedElem && priorFocusedElem && priorFocusedElem.ownerDocument && containsNode(
            priorFocusedElem.ownerDocument.documentElement,
            priorFocusedElem
          )) {
            if (null !== priorSelectionRange && hasSelectionCapabilities(priorFocusedElem)) {
              var start = priorSelectionRange.start, end = priorSelectionRange.end;
              void 0 === end && (end = start);
              if ("selectionStart" in priorFocusedElem)
                priorFocusedElem.selectionStart = start, priorFocusedElem.selectionEnd = Math.min(
                  end,
                  priorFocusedElem.value.length
                );
              else {
                var doc = priorFocusedElem.ownerDocument || document, win = doc && doc.defaultView || window;
                if (win.getSelection) {
                  var selection = win.getSelection(), length = priorFocusedElem.textContent.length, start$jscomp$0 = Math.min(priorSelectionRange.start, length), end$jscomp$0 = void 0 === priorSelectionRange.end ? start$jscomp$0 : Math.min(priorSelectionRange.end, length);
                  !selection.extend && start$jscomp$0 > end$jscomp$0 && (curFocusedElem = end$jscomp$0, end$jscomp$0 = start$jscomp$0, start$jscomp$0 = curFocusedElem);
                  var startMarker = getNodeForCharacterOffset(
                    priorFocusedElem,
                    start$jscomp$0
                  ), endMarker = getNodeForCharacterOffset(
                    priorFocusedElem,
                    end$jscomp$0
                  );
                  if (startMarker && endMarker && (1 !== selection.rangeCount || selection.anchorNode !== startMarker.node || selection.anchorOffset !== startMarker.offset || selection.focusNode !== endMarker.node || selection.focusOffset !== endMarker.offset)) {
                    var range = doc.createRange();
                    range.setStart(startMarker.node, startMarker.offset);
                    selection.removeAllRanges();
                    start$jscomp$0 > end$jscomp$0 ? (selection.addRange(range), selection.extend(endMarker.node, endMarker.offset)) : (range.setEnd(endMarker.node, endMarker.offset), selection.addRange(range));
                  }
                }
              }
            }
            doc = [];
            for (selection = priorFocusedElem; selection = selection.parentNode; )
              1 === selection.nodeType && doc.push({
                element: selection,
                left: selection.scrollLeft,
                top: selection.scrollTop
              });
            "function" === typeof priorFocusedElem.focus && priorFocusedElem.focus();
            for (priorFocusedElem = 0; priorFocusedElem < doc.length; priorFocusedElem++) {
              var info = doc[priorFocusedElem];
              info.element.scrollLeft = info.left;
              info.element.scrollTop = info.top;
            }
          }
          _enabled = !!eventsEnabled;
          selectionInformation = eventsEnabled = null;
        } finally {
          executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootMutationHasEffect;
        }
      }
      root2.current = finishedWork;
      pendingEffectsStatus = 2;
    }
  }
  function flushLayoutEffects() {
    if (2 === pendingEffectsStatus) {
      pendingEffectsStatus = 0;
      var root2 = pendingEffectsRoot, finishedWork = pendingFinishedWork, rootHasLayoutEffect = 0 !== (finishedWork.flags & 8772);
      if (0 !== (finishedWork.subtreeFlags & 8772) || rootHasLayoutEffect) {
        rootHasLayoutEffect = ReactSharedInternals.T;
        ReactSharedInternals.T = null;
        var previousPriority = ReactDOMSharedInternals.p;
        ReactDOMSharedInternals.p = 2;
        var prevExecutionContext = executionContext;
        executionContext |= 4;
        try {
          commitLayoutEffectOnFiber(root2, finishedWork.alternate, finishedWork);
        } finally {
          executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootHasLayoutEffect;
        }
      }
      pendingEffectsStatus = 3;
    }
  }
  function flushSpawnedWork() {
    if (4 === pendingEffectsStatus || 3 === pendingEffectsStatus) {
      pendingEffectsStatus = 0;
      requestPaint();
      var root2 = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, recoverableErrors = pendingRecoverableErrors;
      0 !== (finishedWork.subtreeFlags & 10256) || 0 !== (finishedWork.flags & 10256) ? pendingEffectsStatus = 5 : (pendingEffectsStatus = 0, pendingFinishedWork = pendingEffectsRoot = null, releaseRootPooledCache(root2, root2.pendingLanes));
      var remainingLanes = root2.pendingLanes;
      0 === remainingLanes && (legacyErrorBoundariesThatAlreadyFailed = null);
      lanesToEventPriority(lanes);
      finishedWork = finishedWork.stateNode;
      if (injectedHook && "function" === typeof injectedHook.onCommitFiberRoot)
        try {
          injectedHook.onCommitFiberRoot(
            rendererID,
            finishedWork,
            void 0,
            128 === (finishedWork.current.flags & 128)
          );
        } catch (err) {
        }
      if (null !== recoverableErrors) {
        finishedWork = ReactSharedInternals.T;
        remainingLanes = ReactDOMSharedInternals.p;
        ReactDOMSharedInternals.p = 2;
        ReactSharedInternals.T = null;
        try {
          for (var onRecoverableError = root2.onRecoverableError, i = 0; i < recoverableErrors.length; i++) {
            var recoverableError = recoverableErrors[i];
            onRecoverableError(recoverableError.value, {
              componentStack: recoverableError.stack
            });
          }
        } finally {
          ReactSharedInternals.T = finishedWork, ReactDOMSharedInternals.p = remainingLanes;
        }
      }
      0 !== (pendingEffectsLanes & 3) && flushPendingEffects();
      ensureRootIsScheduled(root2);
      remainingLanes = root2.pendingLanes;
      0 !== (lanes & 261930) && 0 !== (remainingLanes & 42) ? root2 === rootWithNestedUpdates ? nestedUpdateCount++ : (nestedUpdateCount = 0, rootWithNestedUpdates = root2) : nestedUpdateCount = 0;
      flushSyncWorkAcrossRoots_impl(0);
    }
  }
  function releaseRootPooledCache(root2, remainingLanes) {
    0 === (root2.pooledCacheLanes &= remainingLanes) && (remainingLanes = root2.pooledCache, null != remainingLanes && (root2.pooledCache = null, releaseCache(remainingLanes)));
  }
  function flushPendingEffects() {
    flushMutationEffects();
    flushLayoutEffects();
    flushSpawnedWork();
    return flushPassiveEffects();
  }
  function flushPassiveEffects() {
    if (5 !== pendingEffectsStatus) return false;
    var root2 = pendingEffectsRoot, remainingLanes = pendingEffectsRemainingLanes;
    pendingEffectsRemainingLanes = 0;
    var renderPriority = lanesToEventPriority(pendingEffectsLanes), prevTransition = ReactSharedInternals.T, previousPriority = ReactDOMSharedInternals.p;
    try {
      ReactDOMSharedInternals.p = 32 > renderPriority ? 32 : renderPriority;
      ReactSharedInternals.T = null;
      renderPriority = pendingPassiveTransitions;
      pendingPassiveTransitions = null;
      var root$jscomp$0 = pendingEffectsRoot, lanes = pendingEffectsLanes;
      pendingEffectsStatus = 0;
      pendingFinishedWork = pendingEffectsRoot = null;
      pendingEffectsLanes = 0;
      if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(331));
      var prevExecutionContext = executionContext;
      executionContext |= 4;
      commitPassiveUnmountOnFiber(root$jscomp$0.current);
      commitPassiveMountOnFiber(
        root$jscomp$0,
        root$jscomp$0.current,
        lanes,
        renderPriority
      );
      executionContext = prevExecutionContext;
      flushSyncWorkAcrossRoots_impl(0, false);
      if (injectedHook && "function" === typeof injectedHook.onPostCommitFiberRoot)
        try {
          injectedHook.onPostCommitFiberRoot(rendererID, root$jscomp$0);
        } catch (err) {
        }
      return true;
    } finally {
      ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition, releaseRootPooledCache(root2, remainingLanes);
    }
  }
  function captureCommitPhaseErrorOnRoot(rootFiber, sourceFiber, error) {
    sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
    sourceFiber = createRootErrorUpdate(rootFiber.stateNode, sourceFiber, 2);
    rootFiber = enqueueUpdate(rootFiber, sourceFiber, 2);
    null !== rootFiber && (markRootUpdated$1(rootFiber, 2), ensureRootIsScheduled(rootFiber));
  }
  function captureCommitPhaseError(sourceFiber, nearestMountedAncestor, error) {
    if (3 === sourceFiber.tag)
      captureCommitPhaseErrorOnRoot(sourceFiber, sourceFiber, error);
    else
      for (; null !== nearestMountedAncestor; ) {
        if (3 === nearestMountedAncestor.tag) {
          captureCommitPhaseErrorOnRoot(
            nearestMountedAncestor,
            sourceFiber,
            error
          );
          break;
        } else if (1 === nearestMountedAncestor.tag) {
          var instance = nearestMountedAncestor.stateNode;
          if ("function" === typeof nearestMountedAncestor.type.getDerivedStateFromError || "function" === typeof instance.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(instance))) {
            sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
            error = createClassErrorUpdate(2);
            instance = enqueueUpdate(nearestMountedAncestor, error, 2);
            null !== instance && (initializeClassErrorUpdate(
              error,
              instance,
              nearestMountedAncestor,
              sourceFiber
            ), markRootUpdated$1(instance, 2), ensureRootIsScheduled(instance));
            break;
          }
        }
        nearestMountedAncestor = nearestMountedAncestor.return;
      }
  }
  function attachPingListener(root2, wakeable, lanes) {
    var pingCache = root2.pingCache;
    if (null === pingCache) {
      pingCache = root2.pingCache = new PossiblyWeakMap();
      var threadIDs = /* @__PURE__ */ new Set();
      pingCache.set(wakeable, threadIDs);
    } else
      threadIDs = pingCache.get(wakeable), void 0 === threadIDs && (threadIDs = /* @__PURE__ */ new Set(), pingCache.set(wakeable, threadIDs));
    threadIDs.has(lanes) || (workInProgressRootDidAttachPingListener = true, threadIDs.add(lanes), root2 = pingSuspendedRoot.bind(null, root2, wakeable, lanes), wakeable.then(root2, root2));
  }
  function pingSuspendedRoot(root2, wakeable, pingedLanes) {
    var pingCache = root2.pingCache;
    null !== pingCache && pingCache.delete(wakeable);
    root2.pingedLanes |= root2.suspendedLanes & pingedLanes;
    root2.warmLanes &= ~pingedLanes;
    workInProgressRoot === root2 && (workInProgressRootRenderLanes & pingedLanes) === pingedLanes && (4 === workInProgressRootExitStatus || 3 === workInProgressRootExitStatus && (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes && 300 > now() - globalMostRecentFallbackTime ? 0 === (executionContext & 2) && prepareFreshStack(root2, 0) : workInProgressRootPingedLanes |= pingedLanes, workInProgressSuspendedRetryLanes === workInProgressRootRenderLanes && (workInProgressSuspendedRetryLanes = 0));
    ensureRootIsScheduled(root2);
  }
  function retryTimedOutBoundary(boundaryFiber, retryLane) {
    0 === retryLane && (retryLane = claimNextRetryLane());
    boundaryFiber = enqueueConcurrentRenderForLane(boundaryFiber, retryLane);
    null !== boundaryFiber && (markRootUpdated$1(boundaryFiber, retryLane), ensureRootIsScheduled(boundaryFiber));
  }
  function retryDehydratedSuspenseBoundary(boundaryFiber) {
    var suspenseState = boundaryFiber.memoizedState, retryLane = 0;
    null !== suspenseState && (retryLane = suspenseState.retryLane);
    retryTimedOutBoundary(boundaryFiber, retryLane);
  }
  function resolveRetryWakeable(boundaryFiber, wakeable) {
    var retryLane = 0;
    switch (boundaryFiber.tag) {
      case 31:
      case 13:
        var retryCache = boundaryFiber.stateNode;
        var suspenseState = boundaryFiber.memoizedState;
        null !== suspenseState && (retryLane = suspenseState.retryLane);
        break;
      case 19:
        retryCache = boundaryFiber.stateNode;
        break;
      case 22:
        retryCache = boundaryFiber.stateNode._retryCache;
        break;
      default:
        throw Error(formatProdErrorMessage(314));
    }
    null !== retryCache && retryCache.delete(wakeable);
    retryTimedOutBoundary(boundaryFiber, retryLane);
  }
  function scheduleCallback$1(priorityLevel, callback) {
    return scheduleCallback$3(priorityLevel, callback);
  }
  var firstScheduledRoot = null, lastScheduledRoot = null, didScheduleMicrotask = false, mightHavePendingSyncWork = false, isFlushingWork = false, currentEventTransitionLane = 0;
  function ensureRootIsScheduled(root2) {
    root2 !== lastScheduledRoot && null === root2.next && (null === lastScheduledRoot ? firstScheduledRoot = lastScheduledRoot = root2 : lastScheduledRoot = lastScheduledRoot.next = root2);
    mightHavePendingSyncWork = true;
    didScheduleMicrotask || (didScheduleMicrotask = true, scheduleImmediateRootScheduleTask());
  }
  function flushSyncWorkAcrossRoots_impl(syncTransitionLanes, onlyLegacy) {
    if (!isFlushingWork && mightHavePendingSyncWork) {
      isFlushingWork = true;
      do {
        var didPerformSomeWork = false;
        for (var root$170 = firstScheduledRoot; null !== root$170; ) {
          if (0 !== syncTransitionLanes) {
            var pendingLanes = root$170.pendingLanes;
            if (0 === pendingLanes) var JSCompiler_inline_result = 0;
            else {
              var suspendedLanes = root$170.suspendedLanes, pingedLanes = root$170.pingedLanes;
              JSCompiler_inline_result = (1 << 31 - clz32(42 | syncTransitionLanes) + 1) - 1;
              JSCompiler_inline_result &= pendingLanes & ~(suspendedLanes & ~pingedLanes);
              JSCompiler_inline_result = JSCompiler_inline_result & 201326741 ? JSCompiler_inline_result & 201326741 | 1 : JSCompiler_inline_result ? JSCompiler_inline_result | 2 : 0;
            }
            0 !== JSCompiler_inline_result && (didPerformSomeWork = true, performSyncWorkOnRoot(root$170, JSCompiler_inline_result));
          } else
            JSCompiler_inline_result = workInProgressRootRenderLanes, JSCompiler_inline_result = getNextLanes(
              root$170,
              root$170 === workInProgressRoot ? JSCompiler_inline_result : 0,
              null !== root$170.cancelPendingCommit || -1 !== root$170.timeoutHandle
            ), 0 === (JSCompiler_inline_result & 3) || checkIfRootIsPrerendering(root$170, JSCompiler_inline_result) || (didPerformSomeWork = true, performSyncWorkOnRoot(root$170, JSCompiler_inline_result));
          root$170 = root$170.next;
        }
      } while (didPerformSomeWork);
      isFlushingWork = false;
    }
  }
  function processRootScheduleInImmediateTask() {
    processRootScheduleInMicrotask();
  }
  function processRootScheduleInMicrotask() {
    mightHavePendingSyncWork = didScheduleMicrotask = false;
    var syncTransitionLanes = 0;
    0 !== currentEventTransitionLane && shouldAttemptEagerTransition() && (syncTransitionLanes = currentEventTransitionLane);
    for (var currentTime = now(), prev = null, root2 = firstScheduledRoot; null !== root2; ) {
      var next = root2.next, nextLanes = scheduleTaskForRootDuringMicrotask(root2, currentTime);
      if (0 === nextLanes)
        root2.next = null, null === prev ? firstScheduledRoot = next : prev.next = next, null === next && (lastScheduledRoot = prev);
      else if (prev = root2, 0 !== syncTransitionLanes || 0 !== (nextLanes & 3))
        mightHavePendingSyncWork = true;
      root2 = next;
    }
    0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus || flushSyncWorkAcrossRoots_impl(syncTransitionLanes);
    0 !== currentEventTransitionLane && (currentEventTransitionLane = 0);
  }
  function scheduleTaskForRootDuringMicrotask(root2, currentTime) {
    for (var suspendedLanes = root2.suspendedLanes, pingedLanes = root2.pingedLanes, expirationTimes = root2.expirationTimes, lanes = root2.pendingLanes & -62914561; 0 < lanes; ) {
      var index$5 = 31 - clz32(lanes), lane = 1 << index$5, expirationTime = expirationTimes[index$5];
      if (-1 === expirationTime) {
        if (0 === (lane & suspendedLanes) || 0 !== (lane & pingedLanes))
          expirationTimes[index$5] = computeExpirationTime(lane, currentTime);
      } else expirationTime <= currentTime && (root2.expiredLanes |= lane);
      lanes &= ~lane;
    }
    currentTime = workInProgressRoot;
    suspendedLanes = workInProgressRootRenderLanes;
    suspendedLanes = getNextLanes(
      root2,
      root2 === currentTime ? suspendedLanes : 0,
      null !== root2.cancelPendingCommit || -1 !== root2.timeoutHandle
    );
    pingedLanes = root2.callbackNode;
    if (0 === suspendedLanes || root2 === currentTime && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root2.cancelPendingCommit)
      return null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes), root2.callbackNode = null, root2.callbackPriority = 0;
    if (0 === (suspendedLanes & 3) || checkIfRootIsPrerendering(root2, suspendedLanes)) {
      currentTime = suspendedLanes & -suspendedLanes;
      if (currentTime === root2.callbackPriority) return currentTime;
      null !== pingedLanes && cancelCallback$1(pingedLanes);
      switch (lanesToEventPriority(suspendedLanes)) {
        case 2:
        case 8:
          suspendedLanes = UserBlockingPriority;
          break;
        case 32:
          suspendedLanes = NormalPriority$1;
          break;
        case 268435456:
          suspendedLanes = IdlePriority;
          break;
        default:
          suspendedLanes = NormalPriority$1;
      }
      pingedLanes = performWorkOnRootViaSchedulerTask.bind(null, root2);
      suspendedLanes = scheduleCallback$3(suspendedLanes, pingedLanes);
      root2.callbackPriority = currentTime;
      root2.callbackNode = suspendedLanes;
      return currentTime;
    }
    null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes);
    root2.callbackPriority = 2;
    root2.callbackNode = null;
    return 2;
  }
  function performWorkOnRootViaSchedulerTask(root2, didTimeout) {
    if (0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus)
      return root2.callbackNode = null, root2.callbackPriority = 0, null;
    var originalCallbackNode = root2.callbackNode;
    if (flushPendingEffects() && root2.callbackNode !== originalCallbackNode)
      return null;
    var workInProgressRootRenderLanes$jscomp$0 = workInProgressRootRenderLanes;
    workInProgressRootRenderLanes$jscomp$0 = getNextLanes(
      root2,
      root2 === workInProgressRoot ? workInProgressRootRenderLanes$jscomp$0 : 0,
      null !== root2.cancelPendingCommit || -1 !== root2.timeoutHandle
    );
    if (0 === workInProgressRootRenderLanes$jscomp$0) return null;
    performWorkOnRoot(root2, workInProgressRootRenderLanes$jscomp$0, didTimeout);
    scheduleTaskForRootDuringMicrotask(root2, now());
    return null != root2.callbackNode && root2.callbackNode === originalCallbackNode ? performWorkOnRootViaSchedulerTask.bind(null, root2) : null;
  }
  function performSyncWorkOnRoot(root2, lanes) {
    if (flushPendingEffects()) return null;
    performWorkOnRoot(root2, lanes, true);
  }
  function scheduleImmediateRootScheduleTask() {
    scheduleMicrotask(function() {
      0 !== (executionContext & 6) ? scheduleCallback$3(
        ImmediatePriority,
        processRootScheduleInImmediateTask
      ) : processRootScheduleInMicrotask();
    });
  }
  function requestTransitionLane() {
    if (0 === currentEventTransitionLane) {
      var actionScopeLane = currentEntangledLane;
      0 === actionScopeLane && (actionScopeLane = nextTransitionUpdateLane, nextTransitionUpdateLane <<= 1, 0 === (nextTransitionUpdateLane & 261888) && (nextTransitionUpdateLane = 256));
      currentEventTransitionLane = actionScopeLane;
    }
    return currentEventTransitionLane;
  }
  function coerceFormActionProp(actionProp) {
    return null == actionProp || "symbol" === typeof actionProp || "boolean" === typeof actionProp ? null : "function" === typeof actionProp ? actionProp : sanitizeURL("" + actionProp);
  }
  function createFormDataWithSubmitter(form, submitter) {
    var temp = submitter.ownerDocument.createElement("input");
    temp.name = submitter.name;
    temp.value = submitter.value;
    form.id && temp.setAttribute("form", form.id);
    submitter.parentNode.insertBefore(temp, submitter);
    form = new FormData(form);
    temp.parentNode.removeChild(temp);
    return form;
  }
  function extractEvents$1(dispatchQueue, domEventName, maybeTargetInst, nativeEvent, nativeEventTarget) {
    if ("submit" === domEventName && maybeTargetInst && maybeTargetInst.stateNode === nativeEventTarget) {
      var action = coerceFormActionProp(
        (nativeEventTarget[internalPropsKey] || null).action
      ), submitter = nativeEvent.submitter;
      submitter && (domEventName = (domEventName = submitter[internalPropsKey] || null) ? coerceFormActionProp(domEventName.formAction) : submitter.getAttribute("formAction"), null !== domEventName && (action = domEventName, submitter = null));
      var event = new SyntheticEvent(
        "action",
        "action",
        null,
        nativeEvent,
        nativeEventTarget
      );
      dispatchQueue.push({
        event,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (nativeEvent.defaultPrevented) {
                if (0 !== currentEventTransitionLane) {
                  var formData = submitter ? createFormDataWithSubmitter(nativeEventTarget, submitter) : new FormData(nativeEventTarget);
                  startHostTransition(
                    maybeTargetInst,
                    {
                      pending: true,
                      data: formData,
                      method: nativeEventTarget.method,
                      action
                    },
                    null,
                    formData
                  );
                }
              } else
                "function" === typeof action && (event.preventDefault(), formData = submitter ? createFormDataWithSubmitter(nativeEventTarget, submitter) : new FormData(nativeEventTarget), startHostTransition(
                  maybeTargetInst,
                  {
                    pending: true,
                    data: formData,
                    method: nativeEventTarget.method,
                    action
                  },
                  action,
                  formData
                ));
            },
            currentTarget: nativeEventTarget
          }
        ]
      });
    }
  }
  for (var i$jscomp$inline_1577 = 0; i$jscomp$inline_1577 < simpleEventPluginEvents.length; i$jscomp$inline_1577++) {
    var eventName$jscomp$inline_1578 = simpleEventPluginEvents[i$jscomp$inline_1577], domEventName$jscomp$inline_1579 = eventName$jscomp$inline_1578.toLowerCase(), capitalizedEvent$jscomp$inline_1580 = eventName$jscomp$inline_1578[0].toUpperCase() + eventName$jscomp$inline_1578.slice(1);
    registerSimpleEvent(
      domEventName$jscomp$inline_1579,
      "on" + capitalizedEvent$jscomp$inline_1580
    );
  }
  registerSimpleEvent(ANIMATION_END, "onAnimationEnd");
  registerSimpleEvent(ANIMATION_ITERATION, "onAnimationIteration");
  registerSimpleEvent(ANIMATION_START, "onAnimationStart");
  registerSimpleEvent("dblclick", "onDoubleClick");
  registerSimpleEvent("focusin", "onFocus");
  registerSimpleEvent("focusout", "onBlur");
  registerSimpleEvent(TRANSITION_RUN, "onTransitionRun");
  registerSimpleEvent(TRANSITION_START, "onTransitionStart");
  registerSimpleEvent(TRANSITION_CANCEL, "onTransitionCancel");
  registerSimpleEvent(TRANSITION_END, "onTransitionEnd");
  registerDirectEvent("onMouseEnter", ["mouseout", "mouseover"]);
  registerDirectEvent("onMouseLeave", ["mouseout", "mouseover"]);
  registerDirectEvent("onPointerEnter", ["pointerout", "pointerover"]);
  registerDirectEvent("onPointerLeave", ["pointerout", "pointerover"]);
  registerTwoPhaseEvent(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  );
  registerTwoPhaseEvent(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  );
  registerTwoPhaseEvent("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]);
  registerTwoPhaseEvent(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  );
  registerTwoPhaseEvent(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  );
  registerTwoPhaseEvent(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var mediaEventTypes = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), nonDelegatedEvents = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(mediaEventTypes)
  );
  function processDispatchQueue(dispatchQueue, eventSystemFlags) {
    eventSystemFlags = 0 !== (eventSystemFlags & 4);
    for (var i = 0; i < dispatchQueue.length; i++) {
      var _dispatchQueue$i = dispatchQueue[i], event = _dispatchQueue$i.event;
      _dispatchQueue$i = _dispatchQueue$i.listeners;
      a: {
        var previousInstance = void 0;
        if (eventSystemFlags)
          for (var i$jscomp$0 = _dispatchQueue$i.length - 1; 0 <= i$jscomp$0; i$jscomp$0--) {
            var _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0], instance = _dispatchListeners$i.instance, currentTarget = _dispatchListeners$i.currentTarget;
            _dispatchListeners$i = _dispatchListeners$i.listener;
            if (instance !== previousInstance && event.isPropagationStopped())
              break a;
            previousInstance = _dispatchListeners$i;
            event.currentTarget = currentTarget;
            try {
              previousInstance(event);
            } catch (error) {
              reportGlobalError(error);
            }
            event.currentTarget = null;
            previousInstance = instance;
          }
        else
          for (i$jscomp$0 = 0; i$jscomp$0 < _dispatchQueue$i.length; i$jscomp$0++) {
            _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0];
            instance = _dispatchListeners$i.instance;
            currentTarget = _dispatchListeners$i.currentTarget;
            _dispatchListeners$i = _dispatchListeners$i.listener;
            if (instance !== previousInstance && event.isPropagationStopped())
              break a;
            previousInstance = _dispatchListeners$i;
            event.currentTarget = currentTarget;
            try {
              previousInstance(event);
            } catch (error) {
              reportGlobalError(error);
            }
            event.currentTarget = null;
            previousInstance = instance;
          }
      }
    }
  }
  function listenToNonDelegatedEvent(domEventName, targetElement) {
    var JSCompiler_inline_result = targetElement[internalEventHandlersKey];
    void 0 === JSCompiler_inline_result && (JSCompiler_inline_result = targetElement[internalEventHandlersKey] = /* @__PURE__ */ new Set());
    var listenerSetKey = domEventName + "__bubble";
    JSCompiler_inline_result.has(listenerSetKey) || (addTrappedEventListener(targetElement, domEventName, 2, false), JSCompiler_inline_result.add(listenerSetKey));
  }
  function listenToNativeEvent(domEventName, isCapturePhaseListener, target) {
    var eventSystemFlags = 0;
    isCapturePhaseListener && (eventSystemFlags |= 4);
    addTrappedEventListener(
      target,
      domEventName,
      eventSystemFlags,
      isCapturePhaseListener
    );
  }
  var listeningMarker = "_reactListening" + Math.random().toString(36).slice(2);
  function listenToAllSupportedEvents(rootContainerElement) {
    if (!rootContainerElement[listeningMarker]) {
      rootContainerElement[listeningMarker] = true;
      allNativeEvents.forEach(function(domEventName) {
        "selectionchange" !== domEventName && (nonDelegatedEvents.has(domEventName) || listenToNativeEvent(domEventName, false, rootContainerElement), listenToNativeEvent(domEventName, true, rootContainerElement));
      });
      var ownerDocument = 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
      null === ownerDocument || ownerDocument[listeningMarker] || (ownerDocument[listeningMarker] = true, listenToNativeEvent("selectionchange", false, ownerDocument));
    }
  }
  function addTrappedEventListener(targetContainer, domEventName, eventSystemFlags, isCapturePhaseListener) {
    switch (getEventPriority(domEventName)) {
      case 2:
        var listenerWrapper = dispatchDiscreteEvent;
        break;
      case 8:
        listenerWrapper = dispatchContinuousEvent;
        break;
      default:
        listenerWrapper = dispatchEvent;
    }
    eventSystemFlags = listenerWrapper.bind(
      null,
      domEventName,
      eventSystemFlags,
      targetContainer
    );
    listenerWrapper = void 0;
    !passiveBrowserEventsSupported || "touchstart" !== domEventName && "touchmove" !== domEventName && "wheel" !== domEventName || (listenerWrapper = true);
    isCapturePhaseListener ? void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
      capture: true,
      passive: listenerWrapper
    }) : targetContainer.addEventListener(domEventName, eventSystemFlags, true) : void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
      passive: listenerWrapper
    }) : targetContainer.addEventListener(domEventName, eventSystemFlags, false);
  }
  function dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, targetInst$jscomp$0, targetContainer) {
    var ancestorInst = targetInst$jscomp$0;
    if (0 === (eventSystemFlags & 1) && 0 === (eventSystemFlags & 2) && null !== targetInst$jscomp$0)
      a: for (; ; ) {
        if (null === targetInst$jscomp$0) return;
        var nodeTag = targetInst$jscomp$0.tag;
        if (3 === nodeTag || 4 === nodeTag) {
          var container = targetInst$jscomp$0.stateNode.containerInfo;
          if (container === targetContainer) break;
          if (4 === nodeTag)
            for (nodeTag = targetInst$jscomp$0.return; null !== nodeTag; ) {
              var grandTag = nodeTag.tag;
              if ((3 === grandTag || 4 === grandTag) && nodeTag.stateNode.containerInfo === targetContainer)
                return;
              nodeTag = nodeTag.return;
            }
          for (; null !== container; ) {
            nodeTag = getClosestInstanceFromNode(container);
            if (null === nodeTag) return;
            grandTag = nodeTag.tag;
            if (5 === grandTag || 6 === grandTag || 26 === grandTag || 27 === grandTag) {
              targetInst$jscomp$0 = ancestorInst = nodeTag;
              continue a;
            }
            container = container.parentNode;
          }
        }
        targetInst$jscomp$0 = targetInst$jscomp$0.return;
      }
    batchedUpdates$1(function() {
      var targetInst = ancestorInst, nativeEventTarget = getEventTarget(nativeEvent), dispatchQueue = [];
      a: {
        var reactName = topLevelEventsToReactNames.get(domEventName);
        if (void 0 !== reactName) {
          var SyntheticEventCtor = SyntheticEvent, reactEventType = domEventName;
          switch (domEventName) {
            case "keypress":
              if (0 === getEventCharCode(nativeEvent)) break a;
            case "keydown":
            case "keyup":
              SyntheticEventCtor = SyntheticKeyboardEvent;
              break;
            case "focusin":
              reactEventType = "focus";
              SyntheticEventCtor = SyntheticFocusEvent;
              break;
            case "focusout":
              reactEventType = "blur";
              SyntheticEventCtor = SyntheticFocusEvent;
              break;
            case "beforeblur":
            case "afterblur":
              SyntheticEventCtor = SyntheticFocusEvent;
              break;
            case "click":
              if (2 === nativeEvent.button) break a;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              SyntheticEventCtor = SyntheticMouseEvent;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              SyntheticEventCtor = SyntheticDragEvent;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              SyntheticEventCtor = SyntheticTouchEvent;
              break;
            case ANIMATION_END:
            case ANIMATION_ITERATION:
            case ANIMATION_START:
              SyntheticEventCtor = SyntheticAnimationEvent;
              break;
            case TRANSITION_END:
              SyntheticEventCtor = SyntheticTransitionEvent;
              break;
            case "scroll":
            case "scrollend":
              SyntheticEventCtor = SyntheticUIEvent;
              break;
            case "wheel":
              SyntheticEventCtor = SyntheticWheelEvent;
              break;
            case "copy":
            case "cut":
            case "paste":
              SyntheticEventCtor = SyntheticClipboardEvent;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              SyntheticEventCtor = SyntheticPointerEvent;
              break;
            case "toggle":
            case "beforetoggle":
              SyntheticEventCtor = SyntheticToggleEvent;
          }
          var inCapturePhase = 0 !== (eventSystemFlags & 4), accumulateTargetOnly = !inCapturePhase && ("scroll" === domEventName || "scrollend" === domEventName), reactEventName = inCapturePhase ? null !== reactName ? reactName + "Capture" : null : reactName;
          inCapturePhase = [];
          for (var instance = targetInst, lastHostComponent; null !== instance; ) {
            var _instance = instance;
            lastHostComponent = _instance.stateNode;
            _instance = _instance.tag;
            5 !== _instance && 26 !== _instance && 27 !== _instance || null === lastHostComponent || null === reactEventName || (_instance = getListener(instance, reactEventName), null != _instance && inCapturePhase.push(
              createDispatchListener(instance, _instance, lastHostComponent)
            ));
            if (accumulateTargetOnly) break;
            instance = instance.return;
          }
          0 < inCapturePhase.length && (reactName = new SyntheticEventCtor(
            reactName,
            reactEventType,
            null,
            nativeEvent,
            nativeEventTarget
          ), dispatchQueue.push({ event: reactName, listeners: inCapturePhase }));
        }
      }
      if (0 === (eventSystemFlags & 7)) {
        a: {
          reactName = "mouseover" === domEventName || "pointerover" === domEventName;
          SyntheticEventCtor = "mouseout" === domEventName || "pointerout" === domEventName;
          if (reactName && nativeEvent !== currentReplayingEvent && (reactEventType = nativeEvent.relatedTarget || nativeEvent.fromElement) && (getClosestInstanceFromNode(reactEventType) || reactEventType[internalContainerInstanceKey]))
            break a;
          if (SyntheticEventCtor || reactName) {
            reactName = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget : (reactName = nativeEventTarget.ownerDocument) ? reactName.defaultView || reactName.parentWindow : window;
            if (SyntheticEventCtor) {
              if (reactEventType = nativeEvent.relatedTarget || nativeEvent.toElement, SyntheticEventCtor = targetInst, reactEventType = reactEventType ? getClosestInstanceFromNode(reactEventType) : null, null !== reactEventType && (accumulateTargetOnly = getNearestMountedFiber(reactEventType), inCapturePhase = reactEventType.tag, reactEventType !== accumulateTargetOnly || 5 !== inCapturePhase && 27 !== inCapturePhase && 6 !== inCapturePhase))
                reactEventType = null;
            } else SyntheticEventCtor = null, reactEventType = targetInst;
            if (SyntheticEventCtor !== reactEventType) {
              inCapturePhase = SyntheticMouseEvent;
              _instance = "onMouseLeave";
              reactEventName = "onMouseEnter";
              instance = "mouse";
              if ("pointerout" === domEventName || "pointerover" === domEventName)
                inCapturePhase = SyntheticPointerEvent, _instance = "onPointerLeave", reactEventName = "onPointerEnter", instance = "pointer";
              accumulateTargetOnly = null == SyntheticEventCtor ? reactName : getNodeFromInstance(SyntheticEventCtor);
              lastHostComponent = null == reactEventType ? reactName : getNodeFromInstance(reactEventType);
              reactName = new inCapturePhase(
                _instance,
                instance + "leave",
                SyntheticEventCtor,
                nativeEvent,
                nativeEventTarget
              );
              reactName.target = accumulateTargetOnly;
              reactName.relatedTarget = lastHostComponent;
              _instance = null;
              getClosestInstanceFromNode(nativeEventTarget) === targetInst && (inCapturePhase = new inCapturePhase(
                reactEventName,
                instance + "enter",
                reactEventType,
                nativeEvent,
                nativeEventTarget
              ), inCapturePhase.target = lastHostComponent, inCapturePhase.relatedTarget = accumulateTargetOnly, _instance = inCapturePhase);
              accumulateTargetOnly = _instance;
              if (SyntheticEventCtor && reactEventType)
                b: {
                  inCapturePhase = getParent;
                  reactEventName = SyntheticEventCtor;
                  instance = reactEventType;
                  lastHostComponent = 0;
                  for (_instance = reactEventName; _instance; _instance = inCapturePhase(_instance))
                    lastHostComponent++;
                  _instance = 0;
                  for (var tempB = instance; tempB; tempB = inCapturePhase(tempB))
                    _instance++;
                  for (; 0 < lastHostComponent - _instance; )
                    reactEventName = inCapturePhase(reactEventName), lastHostComponent--;
                  for (; 0 < _instance - lastHostComponent; )
                    instance = inCapturePhase(instance), _instance--;
                  for (; lastHostComponent--; ) {
                    if (reactEventName === instance || null !== instance && reactEventName === instance.alternate) {
                      inCapturePhase = reactEventName;
                      break b;
                    }
                    reactEventName = inCapturePhase(reactEventName);
                    instance = inCapturePhase(instance);
                  }
                  inCapturePhase = null;
                }
              else inCapturePhase = null;
              null !== SyntheticEventCtor && accumulateEnterLeaveListenersForEvent(
                dispatchQueue,
                reactName,
                SyntheticEventCtor,
                inCapturePhase,
                false
              );
              null !== reactEventType && null !== accumulateTargetOnly && accumulateEnterLeaveListenersForEvent(
                dispatchQueue,
                accumulateTargetOnly,
                reactEventType,
                inCapturePhase,
                true
              );
            }
          }
        }
        a: {
          reactName = targetInst ? getNodeFromInstance(targetInst) : window;
          SyntheticEventCtor = reactName.nodeName && reactName.nodeName.toLowerCase();
          if ("select" === SyntheticEventCtor || "input" === SyntheticEventCtor && "file" === reactName.type)
            var getTargetInstFunc = getTargetInstForChangeEvent;
          else if (isTextInputElement(reactName))
            if (isInputEventSupported)
              getTargetInstFunc = getTargetInstForInputOrChangeEvent;
            else {
              getTargetInstFunc = getTargetInstForInputEventPolyfill;
              var handleEventFunc = handleEventsForInputEventPolyfill;
            }
          else
            SyntheticEventCtor = reactName.nodeName, !SyntheticEventCtor || "input" !== SyntheticEventCtor.toLowerCase() || "checkbox" !== reactName.type && "radio" !== reactName.type ? targetInst && isCustomElement(targetInst.elementType) && (getTargetInstFunc = getTargetInstForChangeEvent) : getTargetInstFunc = getTargetInstForClickEvent;
          if (getTargetInstFunc && (getTargetInstFunc = getTargetInstFunc(domEventName, targetInst))) {
            createAndAccumulateChangeEvent(
              dispatchQueue,
              getTargetInstFunc,
              nativeEvent,
              nativeEventTarget
            );
            break a;
          }
          handleEventFunc && handleEventFunc(domEventName, reactName, targetInst);
          "focusout" === domEventName && targetInst && "number" === reactName.type && null != targetInst.memoizedProps.value && setDefaultValue(reactName, "number", reactName.value);
        }
        handleEventFunc = targetInst ? getNodeFromInstance(targetInst) : window;
        switch (domEventName) {
          case "focusin":
            if (isTextInputElement(handleEventFunc) || "true" === handleEventFunc.contentEditable)
              activeElement = handleEventFunc, activeElementInst = targetInst, lastSelection = null;
            break;
          case "focusout":
            lastSelection = activeElementInst = activeElement = null;
            break;
          case "mousedown":
            mouseDown = true;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            mouseDown = false;
            constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
            break;
          case "selectionchange":
            if (skipSelectionChangeEvent) break;
          case "keydown":
          case "keyup":
            constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
        }
        var fallbackData;
        if (canUseCompositionEvent)
          b: {
            switch (domEventName) {
              case "compositionstart":
                var eventType = "onCompositionStart";
                break b;
              case "compositionend":
                eventType = "onCompositionEnd";
                break b;
              case "compositionupdate":
                eventType = "onCompositionUpdate";
                break b;
            }
            eventType = void 0;
          }
        else
          isComposing ? isFallbackCompositionEnd(domEventName, nativeEvent) && (eventType = "onCompositionEnd") : "keydown" === domEventName && 229 === nativeEvent.keyCode && (eventType = "onCompositionStart");
        eventType && (useFallbackCompositionData && "ko" !== nativeEvent.locale && (isComposing || "onCompositionStart" !== eventType ? "onCompositionEnd" === eventType && isComposing && (fallbackData = getData()) : (root = nativeEventTarget, startText = "value" in root ? root.value : root.textContent, isComposing = true)), handleEventFunc = accumulateTwoPhaseListeners(targetInst, eventType), 0 < handleEventFunc.length && (eventType = new SyntheticCompositionEvent(
          eventType,
          domEventName,
          null,
          nativeEvent,
          nativeEventTarget
        ), dispatchQueue.push({ event: eventType, listeners: handleEventFunc }), fallbackData ? eventType.data = fallbackData : (fallbackData = getDataFromCustomEvent(nativeEvent), null !== fallbackData && (eventType.data = fallbackData))));
        if (fallbackData = canUseTextInputEvent ? getNativeBeforeInputChars(domEventName, nativeEvent) : getFallbackBeforeInputChars(domEventName, nativeEvent))
          eventType = accumulateTwoPhaseListeners(targetInst, "onBeforeInput"), 0 < eventType.length && (handleEventFunc = new SyntheticCompositionEvent(
            "onBeforeInput",
            "beforeinput",
            null,
            nativeEvent,
            nativeEventTarget
          ), dispatchQueue.push({
            event: handleEventFunc,
            listeners: eventType
          }), handleEventFunc.data = fallbackData);
        extractEvents$1(
          dispatchQueue,
          domEventName,
          targetInst,
          nativeEvent,
          nativeEventTarget
        );
      }
      processDispatchQueue(dispatchQueue, eventSystemFlags);
    });
  }
  function createDispatchListener(instance, listener, currentTarget) {
    return {
      instance,
      listener,
      currentTarget
    };
  }
  function accumulateTwoPhaseListeners(targetFiber, reactName) {
    for (var captureName = reactName + "Capture", listeners = []; null !== targetFiber; ) {
      var _instance2 = targetFiber, stateNode = _instance2.stateNode;
      _instance2 = _instance2.tag;
      5 !== _instance2 && 26 !== _instance2 && 27 !== _instance2 || null === stateNode || (_instance2 = getListener(targetFiber, captureName), null != _instance2 && listeners.unshift(
        createDispatchListener(targetFiber, _instance2, stateNode)
      ), _instance2 = getListener(targetFiber, reactName), null != _instance2 && listeners.push(
        createDispatchListener(targetFiber, _instance2, stateNode)
      ));
      if (3 === targetFiber.tag) return listeners;
      targetFiber = targetFiber.return;
    }
    return [];
  }
  function getParent(inst) {
    if (null === inst) return null;
    do
      inst = inst.return;
    while (inst && 5 !== inst.tag && 27 !== inst.tag);
    return inst ? inst : null;
  }
  function accumulateEnterLeaveListenersForEvent(dispatchQueue, event, target, common, inCapturePhase) {
    for (var registrationName = event._reactName, listeners = []; null !== target && target !== common; ) {
      var _instance3 = target, alternate = _instance3.alternate, stateNode = _instance3.stateNode;
      _instance3 = _instance3.tag;
      if (null !== alternate && alternate === common) break;
      5 !== _instance3 && 26 !== _instance3 && 27 !== _instance3 || null === stateNode || (alternate = stateNode, inCapturePhase ? (stateNode = getListener(target, registrationName), null != stateNode && listeners.unshift(
        createDispatchListener(target, stateNode, alternate)
      )) : inCapturePhase || (stateNode = getListener(target, registrationName), null != stateNode && listeners.push(
        createDispatchListener(target, stateNode, alternate)
      )));
      target = target.return;
    }
    0 !== listeners.length && dispatchQueue.push({ event, listeners });
  }
  var NORMALIZE_NEWLINES_REGEX = /\r\n?/g, NORMALIZE_NULL_AND_REPLACEMENT_REGEX = /\u0000|\uFFFD/g;
  function normalizeMarkupForTextOrAttribute(markup) {
    return ("string" === typeof markup ? markup : "" + markup).replace(NORMALIZE_NEWLINES_REGEX, "\n").replace(NORMALIZE_NULL_AND_REPLACEMENT_REGEX, "");
  }
  function checkForUnmatchedText(serverText, clientText) {
    clientText = normalizeMarkupForTextOrAttribute(clientText);
    return normalizeMarkupForTextOrAttribute(serverText) === clientText ? true : false;
  }
  function setProp(domElement, tag, key, value, props, prevValue) {
    switch (key) {
      case "children":
        "string" === typeof value ? "body" === tag || "textarea" === tag && "" === value || setTextContent(domElement, value) : ("number" === typeof value || "bigint" === typeof value) && "body" !== tag && setTextContent(domElement, "" + value);
        break;
      case "className":
        setValueForKnownAttribute(domElement, "class", value);
        break;
      case "tabIndex":
        setValueForKnownAttribute(domElement, "tabindex", value);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        setValueForKnownAttribute(domElement, key, value);
        break;
      case "style":
        setValueForStyles(domElement, value, prevValue);
        break;
      case "data":
        if ("object" !== tag) {
          setValueForKnownAttribute(domElement, "data", value);
          break;
        }
      case "src":
      case "href":
        if ("" === value && ("a" !== tag || "href" !== key)) {
          domElement.removeAttribute(key);
          break;
        }
        if (null == value || "function" === typeof value || "symbol" === typeof value || "boolean" === typeof value) {
          domElement.removeAttribute(key);
          break;
        }
        value = sanitizeURL("" + value);
        domElement.setAttribute(key, value);
        break;
      case "action":
      case "formAction":
        if ("function" === typeof value) {
          domElement.setAttribute(
            key,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          "function" === typeof prevValue && ("formAction" === key ? ("input" !== tag && setProp(domElement, tag, "name", props.name, props, null), setProp(
            domElement,
            tag,
            "formEncType",
            props.formEncType,
            props,
            null
          ), setProp(
            domElement,
            tag,
            "formMethod",
            props.formMethod,
            props,
            null
          ), setProp(
            domElement,
            tag,
            "formTarget",
            props.formTarget,
            props,
            null
          )) : (setProp(domElement, tag, "encType", props.encType, props, null), setProp(domElement, tag, "method", props.method, props, null), setProp(domElement, tag, "target", props.target, props, null)));
        if (null == value || "symbol" === typeof value || "boolean" === typeof value) {
          domElement.removeAttribute(key);
          break;
        }
        value = sanitizeURL("" + value);
        domElement.setAttribute(key, value);
        break;
      case "onClick":
        null != value && (domElement.onclick = noop$1);
        break;
      case "onScroll":
        null != value && listenToNonDelegatedEvent("scroll", domElement);
        break;
      case "onScrollEnd":
        null != value && listenToNonDelegatedEvent("scrollend", domElement);
        break;
      case "dangerouslySetInnerHTML":
        if (null != value) {
          if ("object" !== typeof value || !("__html" in value))
            throw Error(formatProdErrorMessage(61));
          key = value.__html;
          if (null != key) {
            if (null != props.children) throw Error(formatProdErrorMessage(60));
            domElement.innerHTML = key;
          }
        }
        break;
      case "multiple":
        domElement.multiple = value && "function" !== typeof value && "symbol" !== typeof value;
        break;
      case "muted":
        domElement.muted = value && "function" !== typeof value && "symbol" !== typeof value;
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "defaultValue":
      case "defaultChecked":
      case "innerHTML":
      case "ref":
        break;
      case "autoFocus":
        break;
      case "xlinkHref":
        if (null == value || "function" === typeof value || "boolean" === typeof value || "symbol" === typeof value) {
          domElement.removeAttribute("xlink:href");
          break;
        }
        key = sanitizeURL("" + value);
        domElement.setAttributeNS(
          "http://www.w3.org/1999/xlink",
          "xlink:href",
          key
        );
        break;
      case "contentEditable":
      case "spellCheck":
      case "draggable":
      case "value":
      case "autoReverse":
      case "externalResourcesRequired":
      case "focusable":
      case "preserveAlpha":
        null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, "" + value) : domElement.removeAttribute(key);
        break;
      case "inert":
      case "allowFullScreen":
      case "async":
      case "autoPlay":
      case "controls":
      case "default":
      case "defer":
      case "disabled":
      case "disablePictureInPicture":
      case "disableRemotePlayback":
      case "formNoValidate":
      case "hidden":
      case "loop":
      case "noModule":
      case "noValidate":
      case "open":
      case "playsInline":
      case "readOnly":
      case "required":
      case "reversed":
      case "scoped":
      case "seamless":
      case "itemScope":
        value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, "") : domElement.removeAttribute(key);
        break;
      case "capture":
      case "download":
        true === value ? domElement.setAttribute(key, "") : false !== value && null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        null != value && "function" !== typeof value && "symbol" !== typeof value && !isNaN(value) && 1 <= value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
        break;
      case "rowSpan":
      case "start":
        null == value || "function" === typeof value || "symbol" === typeof value || isNaN(value) ? domElement.removeAttribute(key) : domElement.setAttribute(key, value);
        break;
      case "popover":
        listenToNonDelegatedEvent("beforetoggle", domElement);
        listenToNonDelegatedEvent("toggle", domElement);
        setValueForAttribute(domElement, "popover", value);
        break;
      case "xlinkActuate":
        setValueForNamespacedAttribute(
          domElement,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          value
        );
        break;
      case "xlinkArcrole":
        setValueForNamespacedAttribute(
          domElement,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          value
        );
        break;
      case "xlinkRole":
        setValueForNamespacedAttribute(
          domElement,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          value
        );
        break;
      case "xlinkShow":
        setValueForNamespacedAttribute(
          domElement,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          value
        );
        break;
      case "xlinkTitle":
        setValueForNamespacedAttribute(
          domElement,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          value
        );
        break;
      case "xlinkType":
        setValueForNamespacedAttribute(
          domElement,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          value
        );
        break;
      case "xmlBase":
        setValueForNamespacedAttribute(
          domElement,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          value
        );
        break;
      case "xmlLang":
        setValueForNamespacedAttribute(
          domElement,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          value
        );
        break;
      case "xmlSpace":
        setValueForNamespacedAttribute(
          domElement,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          value
        );
        break;
      case "is":
        setValueForAttribute(domElement, "is", value);
        break;
      case "innerText":
      case "textContent":
        break;
      default:
        if (!(2 < key.length) || "o" !== key[0] && "O" !== key[0] || "n" !== key[1] && "N" !== key[1])
          key = aliases.get(key) || key, setValueForAttribute(domElement, key, value);
    }
  }
  function setPropOnCustomElement(domElement, tag, key, value, props, prevValue) {
    switch (key) {
      case "style":
        setValueForStyles(domElement, value, prevValue);
        break;
      case "dangerouslySetInnerHTML":
        if (null != value) {
          if ("object" !== typeof value || !("__html" in value))
            throw Error(formatProdErrorMessage(61));
          key = value.__html;
          if (null != key) {
            if (null != props.children) throw Error(formatProdErrorMessage(60));
            domElement.innerHTML = key;
          }
        }
        break;
      case "children":
        "string" === typeof value ? setTextContent(domElement, value) : ("number" === typeof value || "bigint" === typeof value) && setTextContent(domElement, "" + value);
        break;
      case "onScroll":
        null != value && listenToNonDelegatedEvent("scroll", domElement);
        break;
      case "onScrollEnd":
        null != value && listenToNonDelegatedEvent("scrollend", domElement);
        break;
      case "onClick":
        null != value && (domElement.onclick = noop$1);
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "innerHTML":
      case "ref":
        break;
      case "innerText":
      case "textContent":
        break;
      default:
        if (!registrationNameDependencies.hasOwnProperty(key))
          a: {
            if ("o" === key[0] && "n" === key[1] && (props = key.endsWith("Capture"), tag = key.slice(2, props ? key.length - 7 : void 0), prevValue = domElement[internalPropsKey] || null, prevValue = null != prevValue ? prevValue[key] : null, "function" === typeof prevValue && domElement.removeEventListener(tag, prevValue, props), "function" === typeof value)) {
              "function" !== typeof prevValue && null !== prevValue && (key in domElement ? domElement[key] = null : domElement.hasAttribute(key) && domElement.removeAttribute(key));
              domElement.addEventListener(tag, value, props);
              break a;
            }
            key in domElement ? domElement[key] = value : true === value ? domElement.setAttribute(key, "") : setValueForAttribute(domElement, key, value);
          }
    }
  }
  function setInitialProperties(domElement, tag, props) {
    switch (tag) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "img":
        listenToNonDelegatedEvent("error", domElement);
        listenToNonDelegatedEvent("load", domElement);
        var hasSrc = false, hasSrcSet = false, propKey;
        for (propKey in props)
          if (props.hasOwnProperty(propKey)) {
            var propValue = props[propKey];
            if (null != propValue)
              switch (propKey) {
                case "src":
                  hasSrc = true;
                  break;
                case "srcSet":
                  hasSrcSet = true;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(formatProdErrorMessage(137, tag));
                default:
                  setProp(domElement, tag, propKey, propValue, props, null);
              }
          }
        hasSrcSet && setProp(domElement, tag, "srcSet", props.srcSet, props, null);
        hasSrc && setProp(domElement, tag, "src", props.src, props, null);
        return;
      case "input":
        listenToNonDelegatedEvent("invalid", domElement);
        var defaultValue2 = propKey = propValue = hasSrcSet = null, checked = null, defaultChecked = null;
        for (hasSrc in props)
          if (props.hasOwnProperty(hasSrc)) {
            var propValue$184 = props[hasSrc];
            if (null != propValue$184)
              switch (hasSrc) {
                case "name":
                  hasSrcSet = propValue$184;
                  break;
                case "type":
                  propValue = propValue$184;
                  break;
                case "checked":
                  checked = propValue$184;
                  break;
                case "defaultChecked":
                  defaultChecked = propValue$184;
                  break;
                case "value":
                  propKey = propValue$184;
                  break;
                case "defaultValue":
                  defaultValue2 = propValue$184;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (null != propValue$184)
                    throw Error(formatProdErrorMessage(137, tag));
                  break;
                default:
                  setProp(domElement, tag, hasSrc, propValue$184, props, null);
              }
          }
        initInput(
          domElement,
          propKey,
          defaultValue2,
          checked,
          defaultChecked,
          propValue,
          hasSrcSet,
          false
        );
        return;
      case "select":
        listenToNonDelegatedEvent("invalid", domElement);
        hasSrc = propValue = propKey = null;
        for (hasSrcSet in props)
          if (props.hasOwnProperty(hasSrcSet) && (defaultValue2 = props[hasSrcSet], null != defaultValue2))
            switch (hasSrcSet) {
              case "value":
                propKey = defaultValue2;
                break;
              case "defaultValue":
                propValue = defaultValue2;
                break;
              case "multiple":
                hasSrc = defaultValue2;
              default:
                setProp(domElement, tag, hasSrcSet, defaultValue2, props, null);
            }
        tag = propKey;
        props = propValue;
        domElement.multiple = !!hasSrc;
        null != tag ? updateOptions(domElement, !!hasSrc, tag, false) : null != props && updateOptions(domElement, !!hasSrc, props, true);
        return;
      case "textarea":
        listenToNonDelegatedEvent("invalid", domElement);
        propKey = hasSrcSet = hasSrc = null;
        for (propValue in props)
          if (props.hasOwnProperty(propValue) && (defaultValue2 = props[propValue], null != defaultValue2))
            switch (propValue) {
              case "value":
                hasSrc = defaultValue2;
                break;
              case "defaultValue":
                hasSrcSet = defaultValue2;
                break;
              case "children":
                propKey = defaultValue2;
                break;
              case "dangerouslySetInnerHTML":
                if (null != defaultValue2) throw Error(formatProdErrorMessage(91));
                break;
              default:
                setProp(domElement, tag, propValue, defaultValue2, props, null);
            }
        initTextarea(domElement, hasSrc, hasSrcSet, propKey);
        return;
      case "option":
        for (checked in props)
          if (props.hasOwnProperty(checked) && (hasSrc = props[checked], null != hasSrc))
            switch (checked) {
              case "selected":
                domElement.selected = hasSrc && "function" !== typeof hasSrc && "symbol" !== typeof hasSrc;
                break;
              default:
                setProp(domElement, tag, checked, hasSrc, props, null);
            }
        return;
      case "dialog":
        listenToNonDelegatedEvent("beforetoggle", domElement);
        listenToNonDelegatedEvent("toggle", domElement);
        listenToNonDelegatedEvent("cancel", domElement);
        listenToNonDelegatedEvent("close", domElement);
        break;
      case "iframe":
      case "object":
        listenToNonDelegatedEvent("load", domElement);
        break;
      case "video":
      case "audio":
        for (hasSrc = 0; hasSrc < mediaEventTypes.length; hasSrc++)
          listenToNonDelegatedEvent(mediaEventTypes[hasSrc], domElement);
        break;
      case "image":
        listenToNonDelegatedEvent("error", domElement);
        listenToNonDelegatedEvent("load", domElement);
        break;
      case "details":
        listenToNonDelegatedEvent("toggle", domElement);
        break;
      case "embed":
      case "source":
      case "link":
        listenToNonDelegatedEvent("error", domElement), listenToNonDelegatedEvent("load", domElement);
      case "area":
      case "base":
      case "br":
      case "col":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "track":
      case "wbr":
      case "menuitem":
        for (defaultChecked in props)
          if (props.hasOwnProperty(defaultChecked) && (hasSrc = props[defaultChecked], null != hasSrc))
            switch (defaultChecked) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(formatProdErrorMessage(137, tag));
              default:
                setProp(domElement, tag, defaultChecked, hasSrc, props, null);
            }
        return;
      default:
        if (isCustomElement(tag)) {
          for (propValue$184 in props)
            props.hasOwnProperty(propValue$184) && (hasSrc = props[propValue$184], void 0 !== hasSrc && setPropOnCustomElement(
              domElement,
              tag,
              propValue$184,
              hasSrc,
              props,
              void 0
            ));
          return;
        }
    }
    for (defaultValue2 in props)
      props.hasOwnProperty(defaultValue2) && (hasSrc = props[defaultValue2], null != hasSrc && setProp(domElement, tag, defaultValue2, hasSrc, props, null));
  }
  function updateProperties(domElement, tag, lastProps, nextProps) {
    switch (tag) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "input":
        var name = null, type = null, value = null, defaultValue2 = null, lastDefaultValue = null, checked = null, defaultChecked = null;
        for (propKey in lastProps) {
          var lastProp = lastProps[propKey];
          if (lastProps.hasOwnProperty(propKey) && null != lastProp)
            switch (propKey) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                lastDefaultValue = lastProp;
              default:
                nextProps.hasOwnProperty(propKey) || setProp(domElement, tag, propKey, null, nextProps, lastProp);
            }
        }
        for (var propKey$201 in nextProps) {
          var propKey = nextProps[propKey$201];
          lastProp = lastProps[propKey$201];
          if (nextProps.hasOwnProperty(propKey$201) && (null != propKey || null != lastProp))
            switch (propKey$201) {
              case "type":
                type = propKey;
                break;
              case "name":
                name = propKey;
                break;
              case "checked":
                checked = propKey;
                break;
              case "defaultChecked":
                defaultChecked = propKey;
                break;
              case "value":
                value = propKey;
                break;
              case "defaultValue":
                defaultValue2 = propKey;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (null != propKey)
                  throw Error(formatProdErrorMessage(137, tag));
                break;
              default:
                propKey !== lastProp && setProp(
                  domElement,
                  tag,
                  propKey$201,
                  propKey,
                  nextProps,
                  lastProp
                );
            }
        }
        updateInput(
          domElement,
          value,
          defaultValue2,
          lastDefaultValue,
          checked,
          defaultChecked,
          type,
          name
        );
        return;
      case "select":
        propKey = value = defaultValue2 = propKey$201 = null;
        for (type in lastProps)
          if (lastDefaultValue = lastProps[type], lastProps.hasOwnProperty(type) && null != lastDefaultValue)
            switch (type) {
              case "value":
                break;
              case "multiple":
                propKey = lastDefaultValue;
              default:
                nextProps.hasOwnProperty(type) || setProp(
                  domElement,
                  tag,
                  type,
                  null,
                  nextProps,
                  lastDefaultValue
                );
            }
        for (name in nextProps)
          if (type = nextProps[name], lastDefaultValue = lastProps[name], nextProps.hasOwnProperty(name) && (null != type || null != lastDefaultValue))
            switch (name) {
              case "value":
                propKey$201 = type;
                break;
              case "defaultValue":
                defaultValue2 = type;
                break;
              case "multiple":
                value = type;
              default:
                type !== lastDefaultValue && setProp(
                  domElement,
                  tag,
                  name,
                  type,
                  nextProps,
                  lastDefaultValue
                );
            }
        tag = defaultValue2;
        lastProps = value;
        nextProps = propKey;
        null != propKey$201 ? updateOptions(domElement, !!lastProps, propKey$201, false) : !!nextProps !== !!lastProps && (null != tag ? updateOptions(domElement, !!lastProps, tag, true) : updateOptions(domElement, !!lastProps, lastProps ? [] : "", false));
        return;
      case "textarea":
        propKey = propKey$201 = null;
        for (defaultValue2 in lastProps)
          if (name = lastProps[defaultValue2], lastProps.hasOwnProperty(defaultValue2) && null != name && !nextProps.hasOwnProperty(defaultValue2))
            switch (defaultValue2) {
              case "value":
                break;
              case "children":
                break;
              default:
                setProp(domElement, tag, defaultValue2, null, nextProps, name);
            }
        for (value in nextProps)
          if (name = nextProps[value], type = lastProps[value], nextProps.hasOwnProperty(value) && (null != name || null != type))
            switch (value) {
              case "value":
                propKey$201 = name;
                break;
              case "defaultValue":
                propKey = name;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (null != name) throw Error(formatProdErrorMessage(91));
                break;
              default:
                name !== type && setProp(domElement, tag, value, name, nextProps, type);
            }
        updateTextarea(domElement, propKey$201, propKey);
        return;
      case "option":
        for (var propKey$217 in lastProps)
          if (propKey$201 = lastProps[propKey$217], lastProps.hasOwnProperty(propKey$217) && null != propKey$201 && !nextProps.hasOwnProperty(propKey$217))
            switch (propKey$217) {
              case "selected":
                domElement.selected = false;
                break;
              default:
                setProp(
                  domElement,
                  tag,
                  propKey$217,
                  null,
                  nextProps,
                  propKey$201
                );
            }
        for (lastDefaultValue in nextProps)
          if (propKey$201 = nextProps[lastDefaultValue], propKey = lastProps[lastDefaultValue], nextProps.hasOwnProperty(lastDefaultValue) && propKey$201 !== propKey && (null != propKey$201 || null != propKey))
            switch (lastDefaultValue) {
              case "selected":
                domElement.selected = propKey$201 && "function" !== typeof propKey$201 && "symbol" !== typeof propKey$201;
                break;
              default:
                setProp(
                  domElement,
                  tag,
                  lastDefaultValue,
                  propKey$201,
                  nextProps,
                  propKey
                );
            }
        return;
      case "img":
      case "link":
      case "area":
      case "base":
      case "br":
      case "col":
      case "embed":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "source":
      case "track":
      case "wbr":
      case "menuitem":
        for (var propKey$222 in lastProps)
          propKey$201 = lastProps[propKey$222], lastProps.hasOwnProperty(propKey$222) && null != propKey$201 && !nextProps.hasOwnProperty(propKey$222) && setProp(domElement, tag, propKey$222, null, nextProps, propKey$201);
        for (checked in nextProps)
          if (propKey$201 = nextProps[checked], propKey = lastProps[checked], nextProps.hasOwnProperty(checked) && propKey$201 !== propKey && (null != propKey$201 || null != propKey))
            switch (checked) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (null != propKey$201)
                  throw Error(formatProdErrorMessage(137, tag));
                break;
              default:
                setProp(
                  domElement,
                  tag,
                  checked,
                  propKey$201,
                  nextProps,
                  propKey
                );
            }
        return;
      default:
        if (isCustomElement(tag)) {
          for (var propKey$227 in lastProps)
            propKey$201 = lastProps[propKey$227], lastProps.hasOwnProperty(propKey$227) && void 0 !== propKey$201 && !nextProps.hasOwnProperty(propKey$227) && setPropOnCustomElement(
              domElement,
              tag,
              propKey$227,
              void 0,
              nextProps,
              propKey$201
            );
          for (defaultChecked in nextProps)
            propKey$201 = nextProps[defaultChecked], propKey = lastProps[defaultChecked], !nextProps.hasOwnProperty(defaultChecked) || propKey$201 === propKey || void 0 === propKey$201 && void 0 === propKey || setPropOnCustomElement(
              domElement,
              tag,
              defaultChecked,
              propKey$201,
              nextProps,
              propKey
            );
          return;
        }
    }
    for (var propKey$232 in lastProps)
      propKey$201 = lastProps[propKey$232], lastProps.hasOwnProperty(propKey$232) && null != propKey$201 && !nextProps.hasOwnProperty(propKey$232) && setProp(domElement, tag, propKey$232, null, nextProps, propKey$201);
    for (lastProp in nextProps)
      propKey$201 = nextProps[lastProp], propKey = lastProps[lastProp], !nextProps.hasOwnProperty(lastProp) || propKey$201 === propKey || null == propKey$201 && null == propKey || setProp(domElement, tag, lastProp, propKey$201, nextProps, propKey);
  }
  function isLikelyStaticResource(initiatorType) {
    switch (initiatorType) {
      case "css":
      case "script":
      case "font":
      case "img":
      case "image":
      case "input":
      case "link":
        return true;
      default:
        return false;
    }
  }
  function estimateBandwidth() {
    if ("function" === typeof performance.getEntriesByType) {
      for (var count = 0, bits = 0, resourceEntries = performance.getEntriesByType("resource"), i = 0; i < resourceEntries.length; i++) {
        var entry = resourceEntries[i], transferSize = entry.transferSize, initiatorType = entry.initiatorType, duration = entry.duration;
        if (transferSize && duration && isLikelyStaticResource(initiatorType)) {
          initiatorType = 0;
          duration = entry.responseEnd;
          for (i += 1; i < resourceEntries.length; i++) {
            var overlapEntry = resourceEntries[i], overlapStartTime = overlapEntry.startTime;
            if (overlapStartTime > duration) break;
            var overlapTransferSize = overlapEntry.transferSize, overlapInitiatorType = overlapEntry.initiatorType;
            overlapTransferSize && isLikelyStaticResource(overlapInitiatorType) && (overlapEntry = overlapEntry.responseEnd, initiatorType += overlapTransferSize * (overlapEntry < duration ? 1 : (duration - overlapStartTime) / (overlapEntry - overlapStartTime)));
          }
          --i;
          bits += 8 * (transferSize + initiatorType) / (entry.duration / 1e3);
          count++;
          if (10 < count) break;
        }
      }
      if (0 < count) return bits / count / 1e6;
    }
    return navigator.connection && (count = navigator.connection.downlink, "number" === typeof count) ? count : 5;
  }
  var eventsEnabled = null, selectionInformation = null;
  function getOwnerDocumentFromRootContainer(rootContainerElement) {
    return 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
  }
  function getOwnHostContext(namespaceURI) {
    switch (namespaceURI) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function getChildHostContextProd(parentNamespace, type) {
    if (0 === parentNamespace)
      switch (type) {
        case "svg":
          return 1;
        case "math":
          return 2;
        default:
          return 0;
      }
    return 1 === parentNamespace && "foreignObject" === type ? 0 : parentNamespace;
  }
  function shouldSetTextContent(type, props) {
    return "textarea" === type || "noscript" === type || "string" === typeof props.children || "number" === typeof props.children || "bigint" === typeof props.children || "object" === typeof props.dangerouslySetInnerHTML && null !== props.dangerouslySetInnerHTML && null != props.dangerouslySetInnerHTML.__html;
  }
  var currentPopstateTransitionEvent = null;
  function shouldAttemptEagerTransition() {
    var event = window.event;
    if (event && "popstate" === event.type) {
      if (event === currentPopstateTransitionEvent) return false;
      currentPopstateTransitionEvent = event;
      return true;
    }
    currentPopstateTransitionEvent = null;
    return false;
  }
  var scheduleTimeout = "function" === typeof setTimeout ? setTimeout : void 0, cancelTimeout = "function" === typeof clearTimeout ? clearTimeout : void 0, localPromise = "function" === typeof Promise ? Promise : void 0, scheduleMicrotask = "function" === typeof queueMicrotask ? queueMicrotask : "undefined" !== typeof localPromise ? function(callback) {
    return localPromise.resolve(null).then(callback).catch(handleErrorInNextTick);
  } : scheduleTimeout;
  function handleErrorInNextTick(error) {
    setTimeout(function() {
      throw error;
    });
  }
  function isSingletonScope(type) {
    return "head" === type;
  }
  function clearHydrationBoundary(parentInstance, hydrationInstance) {
    var node = hydrationInstance, depth = 0;
    do {
      var nextNode = node.nextSibling;
      parentInstance.removeChild(node);
      if (nextNode && 8 === nextNode.nodeType)
        if (node = nextNode.data, "/$" === node || "/&" === node) {
          if (0 === depth) {
            parentInstance.removeChild(nextNode);
            retryIfBlockedOn(hydrationInstance);
            return;
          }
          depth--;
        } else if ("$" === node || "$?" === node || "$~" === node || "$!" === node || "&" === node)
          depth++;
        else if ("html" === node)
          releaseSingletonInstance(parentInstance.ownerDocument.documentElement);
        else if ("head" === node) {
          node = parentInstance.ownerDocument.head;
          releaseSingletonInstance(node);
          for (var node$jscomp$0 = node.firstChild; node$jscomp$0; ) {
            var nextNode$jscomp$0 = node$jscomp$0.nextSibling, nodeName = node$jscomp$0.nodeName;
            node$jscomp$0[internalHoistableMarker] || "SCRIPT" === nodeName || "STYLE" === nodeName || "LINK" === nodeName && "stylesheet" === node$jscomp$0.rel.toLowerCase() || node.removeChild(node$jscomp$0);
            node$jscomp$0 = nextNode$jscomp$0;
          }
        } else
          "body" === node && releaseSingletonInstance(parentInstance.ownerDocument.body);
      node = nextNode;
    } while (node);
    retryIfBlockedOn(hydrationInstance);
  }
  function hideOrUnhideDehydratedBoundary(suspenseInstance, isHidden) {
    var node = suspenseInstance;
    suspenseInstance = 0;
    do {
      var nextNode = node.nextSibling;
      1 === node.nodeType ? isHidden ? (node._stashedDisplay = node.style.display, node.style.display = "none") : (node.style.display = node._stashedDisplay || "", "" === node.getAttribute("style") && node.removeAttribute("style")) : 3 === node.nodeType && (isHidden ? (node._stashedText = node.nodeValue, node.nodeValue = "") : node.nodeValue = node._stashedText || "");
      if (nextNode && 8 === nextNode.nodeType)
        if (node = nextNode.data, "/$" === node)
          if (0 === suspenseInstance) break;
          else suspenseInstance--;
        else
          "$" !== node && "$?" !== node && "$~" !== node && "$!" !== node || suspenseInstance++;
      node = nextNode;
    } while (node);
  }
  function clearContainerSparingly(container) {
    var nextNode = container.firstChild;
    nextNode && 10 === nextNode.nodeType && (nextNode = nextNode.nextSibling);
    for (; nextNode; ) {
      var node = nextNode;
      nextNode = nextNode.nextSibling;
      switch (node.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          clearContainerSparingly(node);
          detachDeletedInstance(node);
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if ("stylesheet" === node.rel.toLowerCase()) continue;
      }
      container.removeChild(node);
    }
  }
  function canHydrateInstance(instance, type, props, inRootOrSingleton) {
    for (; 1 === instance.nodeType; ) {
      var anyProps = props;
      if (instance.nodeName.toLowerCase() !== type.toLowerCase()) {
        if (!inRootOrSingleton && ("INPUT" !== instance.nodeName || "hidden" !== instance.type))
          break;
      } else if (!inRootOrSingleton)
        if ("input" === type && "hidden" === instance.type) {
          var name = null == anyProps.name ? null : "" + anyProps.name;
          if ("hidden" === anyProps.type && instance.getAttribute("name") === name)
            return instance;
        } else return instance;
      else if (!instance[internalHoistableMarker])
        switch (type) {
          case "meta":
            if (!instance.hasAttribute("itemprop")) break;
            return instance;
          case "link":
            name = instance.getAttribute("rel");
            if ("stylesheet" === name && instance.hasAttribute("data-precedence"))
              break;
            else if (name !== anyProps.rel || instance.getAttribute("href") !== (null == anyProps.href || "" === anyProps.href ? null : anyProps.href) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin) || instance.getAttribute("title") !== (null == anyProps.title ? null : anyProps.title))
              break;
            return instance;
          case "style":
            if (instance.hasAttribute("data-precedence")) break;
            return instance;
          case "script":
            name = instance.getAttribute("src");
            if ((name !== (null == anyProps.src ? null : anyProps.src) || instance.getAttribute("type") !== (null == anyProps.type ? null : anyProps.type) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin)) && name && instance.hasAttribute("async") && !instance.hasAttribute("itemprop"))
              break;
            return instance;
          default:
            return instance;
        }
      instance = getNextHydratable(instance.nextSibling);
      if (null === instance) break;
    }
    return null;
  }
  function canHydrateTextInstance(instance, text, inRootOrSingleton) {
    if ("" === text) return null;
    for (; 3 !== instance.nodeType; ) {
      if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton)
        return null;
      instance = getNextHydratable(instance.nextSibling);
      if (null === instance) return null;
    }
    return instance;
  }
  function canHydrateHydrationBoundary(instance, inRootOrSingleton) {
    for (; 8 !== instance.nodeType; ) {
      if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton)
        return null;
      instance = getNextHydratable(instance.nextSibling);
      if (null === instance) return null;
    }
    return instance;
  }
  function isSuspenseInstancePending(instance) {
    return "$?" === instance.data || "$~" === instance.data;
  }
  function isSuspenseInstanceFallback(instance) {
    return "$!" === instance.data || "$?" === instance.data && "loading" !== instance.ownerDocument.readyState;
  }
  function registerSuspenseInstanceRetry(instance, callback) {
    var ownerDocument = instance.ownerDocument;
    if ("$~" === instance.data) instance._reactRetry = callback;
    else if ("$?" !== instance.data || "loading" !== ownerDocument.readyState)
      callback();
    else {
      var listener = function() {
        callback();
        ownerDocument.removeEventListener("DOMContentLoaded", listener);
      };
      ownerDocument.addEventListener("DOMContentLoaded", listener);
      instance._reactRetry = listener;
    }
  }
  function getNextHydratable(node) {
    for (; null != node; node = node.nextSibling) {
      var nodeType = node.nodeType;
      if (1 === nodeType || 3 === nodeType) break;
      if (8 === nodeType) {
        nodeType = node.data;
        if ("$" === nodeType || "$!" === nodeType || "$?" === nodeType || "$~" === nodeType || "&" === nodeType || "F!" === nodeType || "F" === nodeType)
          break;
        if ("/$" === nodeType || "/&" === nodeType) return null;
      }
    }
    return node;
  }
  var previousHydratableOnEnteringScopedSingleton = null;
  function getNextHydratableInstanceAfterHydrationBoundary(hydrationInstance) {
    hydrationInstance = hydrationInstance.nextSibling;
    for (var depth = 0; hydrationInstance; ) {
      if (8 === hydrationInstance.nodeType) {
        var data = hydrationInstance.data;
        if ("/$" === data || "/&" === data) {
          if (0 === depth)
            return getNextHydratable(hydrationInstance.nextSibling);
          depth--;
        } else
          "$" !== data && "$!" !== data && "$?" !== data && "$~" !== data && "&" !== data || depth++;
      }
      hydrationInstance = hydrationInstance.nextSibling;
    }
    return null;
  }
  function getParentHydrationBoundary(targetInstance) {
    targetInstance = targetInstance.previousSibling;
    for (var depth = 0; targetInstance; ) {
      if (8 === targetInstance.nodeType) {
        var data = targetInstance.data;
        if ("$" === data || "$!" === data || "$?" === data || "$~" === data || "&" === data) {
          if (0 === depth) return targetInstance;
          depth--;
        } else "/$" !== data && "/&" !== data || depth++;
      }
      targetInstance = targetInstance.previousSibling;
    }
    return null;
  }
  function resolveSingletonInstance(type, props, rootContainerInstance) {
    props = getOwnerDocumentFromRootContainer(rootContainerInstance);
    switch (type) {
      case "html":
        type = props.documentElement;
        if (!type) throw Error(formatProdErrorMessage(452));
        return type;
      case "head":
        type = props.head;
        if (!type) throw Error(formatProdErrorMessage(453));
        return type;
      case "body":
        type = props.body;
        if (!type) throw Error(formatProdErrorMessage(454));
        return type;
      default:
        throw Error(formatProdErrorMessage(451));
    }
  }
  function releaseSingletonInstance(instance) {
    for (var attributes = instance.attributes; attributes.length; )
      instance.removeAttributeNode(attributes[0]);
    detachDeletedInstance(instance);
  }
  var preloadPropsMap = /* @__PURE__ */ new Map(), preconnectsSet = /* @__PURE__ */ new Set();
  function getHoistableRoot(container) {
    return "function" === typeof container.getRootNode ? container.getRootNode() : 9 === container.nodeType ? container : container.ownerDocument;
  }
  var previousDispatcher = ReactDOMSharedInternals.d;
  ReactDOMSharedInternals.d = {
    f: flushSyncWork,
    r: requestFormReset,
    D: prefetchDNS,
    C: preconnect,
    L: preload,
    m: preloadModule,
    X: preinitScript,
    S: preinitStyle,
    M: preinitModuleScript
  };
  function flushSyncWork() {
    var previousWasRendering = previousDispatcher.f(), wasRendering = flushSyncWork$1();
    return previousWasRendering || wasRendering;
  }
  function requestFormReset(form) {
    var formInst = getInstanceFromNode(form);
    null !== formInst && 5 === formInst.tag && "form" === formInst.type ? requestFormReset$1(formInst) : previousDispatcher.r(form);
  }
  var globalDocument = "undefined" === typeof document ? null : document;
  function preconnectAs(rel, href, crossOrigin) {
    var ownerDocument = globalDocument;
    if (ownerDocument && "string" === typeof href && href) {
      var limitedEscapedHref = escapeSelectorAttributeValueInsideDoubleQuotes(href);
      limitedEscapedHref = 'link[rel="' + rel + '"][href="' + limitedEscapedHref + '"]';
      "string" === typeof crossOrigin && (limitedEscapedHref += '[crossorigin="' + crossOrigin + '"]');
      preconnectsSet.has(limitedEscapedHref) || (preconnectsSet.add(limitedEscapedHref), rel = { rel, crossOrigin, href }, null === ownerDocument.querySelector(limitedEscapedHref) && (href = ownerDocument.createElement("link"), setInitialProperties(href, "link", rel), markNodeAsHoistable(href), ownerDocument.head.appendChild(href)));
    }
  }
  function prefetchDNS(href) {
    previousDispatcher.D(href);
    preconnectAs("dns-prefetch", href, null);
  }
  function preconnect(href, crossOrigin) {
    previousDispatcher.C(href, crossOrigin);
    preconnectAs("preconnect", href, crossOrigin);
  }
  function preload(href, as, options2) {
    previousDispatcher.L(href, as, options2);
    var ownerDocument = globalDocument;
    if (ownerDocument && href && as) {
      var preloadSelector = 'link[rel="preload"][as="' + escapeSelectorAttributeValueInsideDoubleQuotes(as) + '"]';
      "image" === as ? options2 && options2.imageSrcSet ? (preloadSelector += '[imagesrcset="' + escapeSelectorAttributeValueInsideDoubleQuotes(
        options2.imageSrcSet
      ) + '"]', "string" === typeof options2.imageSizes && (preloadSelector += '[imagesizes="' + escapeSelectorAttributeValueInsideDoubleQuotes(
        options2.imageSizes
      ) + '"]')) : preloadSelector += '[href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"]' : preloadSelector += '[href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"]';
      var key = preloadSelector;
      switch (as) {
        case "style":
          key = getStyleKey(href);
          break;
        case "script":
          key = getScriptKey(href);
      }
      preloadPropsMap.has(key) || (href = assign(
        {
          rel: "preload",
          href: "image" === as && options2 && options2.imageSrcSet ? void 0 : href,
          as
        },
        options2
      ), preloadPropsMap.set(key, href), null !== ownerDocument.querySelector(preloadSelector) || "style" === as && ownerDocument.querySelector(getStylesheetSelectorFromKey(key)) || "script" === as && ownerDocument.querySelector(getScriptSelectorFromKey(key)) || (as = ownerDocument.createElement("link"), setInitialProperties(as, "link", href), markNodeAsHoistable(as), ownerDocument.head.appendChild(as)));
    }
  }
  function preloadModule(href, options2) {
    previousDispatcher.m(href, options2);
    var ownerDocument = globalDocument;
    if (ownerDocument && href) {
      var as = options2 && "string" === typeof options2.as ? options2.as : "script", preloadSelector = 'link[rel="modulepreload"][as="' + escapeSelectorAttributeValueInsideDoubleQuotes(as) + '"][href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"]', key = preloadSelector;
      switch (as) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          key = getScriptKey(href);
      }
      if (!preloadPropsMap.has(key) && (href = assign({ rel: "modulepreload", href }, options2), preloadPropsMap.set(key, href), null === ownerDocument.querySelector(preloadSelector))) {
        switch (as) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (ownerDocument.querySelector(getScriptSelectorFromKey(key)))
              return;
        }
        as = ownerDocument.createElement("link");
        setInitialProperties(as, "link", href);
        markNodeAsHoistable(as);
        ownerDocument.head.appendChild(as);
      }
    }
  }
  function preinitStyle(href, precedence, options2) {
    previousDispatcher.S(href, precedence, options2);
    var ownerDocument = globalDocument;
    if (ownerDocument && href) {
      var styles = getResourcesFromRoot(ownerDocument).hoistableStyles, key = getStyleKey(href);
      precedence = precedence || "default";
      var resource = styles.get(key);
      if (!resource) {
        var state = { loading: 0, preload: null };
        if (resource = ownerDocument.querySelector(
          getStylesheetSelectorFromKey(key)
        ))
          state.loading = 5;
        else {
          href = assign(
            { rel: "stylesheet", href, "data-precedence": precedence },
            options2
          );
          (options2 = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(href, options2);
          var link = resource = ownerDocument.createElement("link");
          markNodeAsHoistable(link);
          setInitialProperties(link, "link", href);
          link._p = new Promise(function(resolve, reject) {
            link.onload = resolve;
            link.onerror = reject;
          });
          link.addEventListener("load", function() {
            state.loading |= 1;
          });
          link.addEventListener("error", function() {
            state.loading |= 2;
          });
          state.loading |= 4;
          insertStylesheet(resource, precedence, ownerDocument);
        }
        resource = {
          type: "stylesheet",
          instance: resource,
          count: 1,
          state
        };
        styles.set(key, resource);
      }
    }
  }
  function preinitScript(src, options2) {
    previousDispatcher.X(src, options2);
    var ownerDocument = globalDocument;
    if (ownerDocument && src) {
      var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
      resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({ src, async: true }, options2), (options2 = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options2), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
        type: "script",
        instance: resource,
        count: 1,
        state: null
      }, scripts.set(key, resource));
    }
  }
  function preinitModuleScript(src, options2) {
    previousDispatcher.M(src, options2);
    var ownerDocument = globalDocument;
    if (ownerDocument && src) {
      var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
      resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({ src, async: true, type: "module" }, options2), (options2 = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options2), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
        type: "script",
        instance: resource,
        count: 1,
        state: null
      }, scripts.set(key, resource));
    }
  }
  function getResource(type, currentProps, pendingProps, currentResource) {
    var JSCompiler_inline_result = (JSCompiler_inline_result = rootInstanceStackCursor.current) ? getHoistableRoot(JSCompiler_inline_result) : null;
    if (!JSCompiler_inline_result) throw Error(formatProdErrorMessage(446));
    switch (type) {
      case "meta":
      case "title":
        return null;
      case "style":
        return "string" === typeof pendingProps.precedence && "string" === typeof pendingProps.href ? (currentProps = getStyleKey(pendingProps.href), pendingProps = getResourcesFromRoot(
          JSCompiler_inline_result
        ).hoistableStyles, currentResource = pendingProps.get(currentProps), currentResource || (currentResource = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, pendingProps.set(currentProps, currentResource)), currentResource) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if ("stylesheet" === pendingProps.rel && "string" === typeof pendingProps.href && "string" === typeof pendingProps.precedence) {
          type = getStyleKey(pendingProps.href);
          var styles$243 = getResourcesFromRoot(
            JSCompiler_inline_result
          ).hoistableStyles, resource$244 = styles$243.get(type);
          resource$244 || (JSCompiler_inline_result = JSCompiler_inline_result.ownerDocument || JSCompiler_inline_result, resource$244 = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, styles$243.set(type, resource$244), (styles$243 = JSCompiler_inline_result.querySelector(
            getStylesheetSelectorFromKey(type)
          )) && !styles$243._p && (resource$244.instance = styles$243, resource$244.state.loading = 5), preloadPropsMap.has(type) || (pendingProps = {
            rel: "preload",
            as: "style",
            href: pendingProps.href,
            crossOrigin: pendingProps.crossOrigin,
            integrity: pendingProps.integrity,
            media: pendingProps.media,
            hrefLang: pendingProps.hrefLang,
            referrerPolicy: pendingProps.referrerPolicy
          }, preloadPropsMap.set(type, pendingProps), styles$243 || preloadStylesheet(
            JSCompiler_inline_result,
            type,
            pendingProps,
            resource$244.state
          )));
          if (currentProps && null === currentResource)
            throw Error(formatProdErrorMessage(528, ""));
          return resource$244;
        }
        if (currentProps && null !== currentResource)
          throw Error(formatProdErrorMessage(529, ""));
        return null;
      case "script":
        return currentProps = pendingProps.async, pendingProps = pendingProps.src, "string" === typeof pendingProps && currentProps && "function" !== typeof currentProps && "symbol" !== typeof currentProps ? (currentProps = getScriptKey(pendingProps), pendingProps = getResourcesFromRoot(
          JSCompiler_inline_result
        ).hoistableScripts, currentResource = pendingProps.get(currentProps), currentResource || (currentResource = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, pendingProps.set(currentProps, currentResource)), currentResource) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(formatProdErrorMessage(444, type));
    }
  }
  function getStyleKey(href) {
    return 'href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"';
  }
  function getStylesheetSelectorFromKey(key) {
    return 'link[rel="stylesheet"][' + key + "]";
  }
  function stylesheetPropsFromRawProps(rawProps) {
    return assign({}, rawProps, {
      "data-precedence": rawProps.precedence,
      precedence: null
    });
  }
  function preloadStylesheet(ownerDocument, key, preloadProps, state) {
    ownerDocument.querySelector('link[rel="preload"][as="style"][' + key + "]") ? state.loading = 1 : (key = ownerDocument.createElement("link"), state.preload = key, key.addEventListener("load", function() {
      return state.loading |= 1;
    }), key.addEventListener("error", function() {
      return state.loading |= 2;
    }), setInitialProperties(key, "link", preloadProps), markNodeAsHoistable(key), ownerDocument.head.appendChild(key));
  }
  function getScriptKey(src) {
    return '[src="' + escapeSelectorAttributeValueInsideDoubleQuotes(src) + '"]';
  }
  function getScriptSelectorFromKey(key) {
    return "script[async]" + key;
  }
  function acquireResource(hoistableRoot, resource, props) {
    resource.count++;
    if (null === resource.instance)
      switch (resource.type) {
        case "style":
          var instance = hoistableRoot.querySelector(
            'style[data-href~="' + escapeSelectorAttributeValueInsideDoubleQuotes(props.href) + '"]'
          );
          if (instance)
            return resource.instance = instance, markNodeAsHoistable(instance), instance;
          var styleProps = assign({}, props, {
            "data-href": props.href,
            "data-precedence": props.precedence,
            href: null,
            precedence: null
          });
          instance = (hoistableRoot.ownerDocument || hoistableRoot).createElement(
            "style"
          );
          markNodeAsHoistable(instance);
          setInitialProperties(instance, "style", styleProps);
          insertStylesheet(instance, props.precedence, hoistableRoot);
          return resource.instance = instance;
        case "stylesheet":
          styleProps = getStyleKey(props.href);
          var instance$249 = hoistableRoot.querySelector(
            getStylesheetSelectorFromKey(styleProps)
          );
          if (instance$249)
            return resource.state.loading |= 4, resource.instance = instance$249, markNodeAsHoistable(instance$249), instance$249;
          instance = stylesheetPropsFromRawProps(props);
          (styleProps = preloadPropsMap.get(styleProps)) && adoptPreloadPropsForStylesheet(instance, styleProps);
          instance$249 = (hoistableRoot.ownerDocument || hoistableRoot).createElement("link");
          markNodeAsHoistable(instance$249);
          var linkInstance = instance$249;
          linkInstance._p = new Promise(function(resolve, reject) {
            linkInstance.onload = resolve;
            linkInstance.onerror = reject;
          });
          setInitialProperties(instance$249, "link", instance);
          resource.state.loading |= 4;
          insertStylesheet(instance$249, props.precedence, hoistableRoot);
          return resource.instance = instance$249;
        case "script":
          instance$249 = getScriptKey(props.src);
          if (styleProps = hoistableRoot.querySelector(
            getScriptSelectorFromKey(instance$249)
          ))
            return resource.instance = styleProps, markNodeAsHoistable(styleProps), styleProps;
          instance = props;
          if (styleProps = preloadPropsMap.get(instance$249))
            instance = assign({}, props), adoptPreloadPropsForScript(instance, styleProps);
          hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
          styleProps = hoistableRoot.createElement("script");
          markNodeAsHoistable(styleProps);
          setInitialProperties(styleProps, "link", instance);
          hoistableRoot.head.appendChild(styleProps);
          return resource.instance = styleProps;
        case "void":
          return null;
        default:
          throw Error(formatProdErrorMessage(443, resource.type));
      }
    else
      "stylesheet" === resource.type && 0 === (resource.state.loading & 4) && (instance = resource.instance, resource.state.loading |= 4, insertStylesheet(instance, props.precedence, hoistableRoot));
    return resource.instance;
  }
  function insertStylesheet(instance, precedence, root2) {
    for (var nodes = root2.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), last = nodes.length ? nodes[nodes.length - 1] : null, prior = last, i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.dataset.precedence === precedence) prior = node;
      else if (prior !== last) break;
    }
    prior ? prior.parentNode.insertBefore(instance, prior.nextSibling) : (precedence = 9 === root2.nodeType ? root2.head : root2, precedence.insertBefore(instance, precedence.firstChild));
  }
  function adoptPreloadPropsForStylesheet(stylesheetProps, preloadProps) {
    null == stylesheetProps.crossOrigin && (stylesheetProps.crossOrigin = preloadProps.crossOrigin);
    null == stylesheetProps.referrerPolicy && (stylesheetProps.referrerPolicy = preloadProps.referrerPolicy);
    null == stylesheetProps.title && (stylesheetProps.title = preloadProps.title);
  }
  function adoptPreloadPropsForScript(scriptProps, preloadProps) {
    null == scriptProps.crossOrigin && (scriptProps.crossOrigin = preloadProps.crossOrigin);
    null == scriptProps.referrerPolicy && (scriptProps.referrerPolicy = preloadProps.referrerPolicy);
    null == scriptProps.integrity && (scriptProps.integrity = preloadProps.integrity);
  }
  var tagCaches = null;
  function getHydratableHoistableCache(type, keyAttribute, ownerDocument) {
    if (null === tagCaches) {
      var cache = /* @__PURE__ */ new Map();
      var caches = tagCaches = /* @__PURE__ */ new Map();
      caches.set(ownerDocument, cache);
    } else
      caches = tagCaches, cache = caches.get(ownerDocument), cache || (cache = /* @__PURE__ */ new Map(), caches.set(ownerDocument, cache));
    if (cache.has(type)) return cache;
    cache.set(type, null);
    ownerDocument = ownerDocument.getElementsByTagName(type);
    for (caches = 0; caches < ownerDocument.length; caches++) {
      var node = ownerDocument[caches];
      if (!(node[internalHoistableMarker] || node[internalInstanceKey] || "link" === type && "stylesheet" === node.getAttribute("rel")) && "http://www.w3.org/2000/svg" !== node.namespaceURI) {
        var nodeKey = node.getAttribute(keyAttribute) || "";
        nodeKey = type + nodeKey;
        var existing = cache.get(nodeKey);
        existing ? existing.push(node) : cache.set(nodeKey, [node]);
      }
    }
    return cache;
  }
  function mountHoistable(hoistableRoot, type, instance) {
    hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
    hoistableRoot.head.insertBefore(
      instance,
      "title" === type ? hoistableRoot.querySelector("head > title") : null
    );
  }
  function isHostHoistableType(type, props, hostContext) {
    if (1 === hostContext || null != props.itemProp) return false;
    switch (type) {
      case "meta":
      case "title":
        return true;
      case "style":
        if ("string" !== typeof props.precedence || "string" !== typeof props.href || "" === props.href)
          break;
        return true;
      case "link":
        if ("string" !== typeof props.rel || "string" !== typeof props.href || "" === props.href || props.onLoad || props.onError)
          break;
        switch (props.rel) {
          case "stylesheet":
            return type = props.disabled, "string" === typeof props.precedence && null == type;
          default:
            return true;
        }
      case "script":
        if (props.async && "function" !== typeof props.async && "symbol" !== typeof props.async && !props.onLoad && !props.onError && props.src && "string" === typeof props.src)
          return true;
    }
    return false;
  }
  function preloadResource(resource) {
    return "stylesheet" === resource.type && 0 === (resource.state.loading & 3) ? false : true;
  }
  function suspendResource(state, hoistableRoot, resource, props) {
    if ("stylesheet" === resource.type && ("string" !== typeof props.media || false !== matchMedia(props.media).matches) && 0 === (resource.state.loading & 4)) {
      if (null === resource.instance) {
        var key = getStyleKey(props.href), instance = hoistableRoot.querySelector(
          getStylesheetSelectorFromKey(key)
        );
        if (instance) {
          hoistableRoot = instance._p;
          null !== hoistableRoot && "object" === typeof hoistableRoot && "function" === typeof hoistableRoot.then && (state.count++, state = onUnsuspend.bind(state), hoistableRoot.then(state, state));
          resource.state.loading |= 4;
          resource.instance = instance;
          markNodeAsHoistable(instance);
          return;
        }
        instance = hoistableRoot.ownerDocument || hoistableRoot;
        props = stylesheetPropsFromRawProps(props);
        (key = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(props, key);
        instance = instance.createElement("link");
        markNodeAsHoistable(instance);
        var linkInstance = instance;
        linkInstance._p = new Promise(function(resolve, reject) {
          linkInstance.onload = resolve;
          linkInstance.onerror = reject;
        });
        setInitialProperties(instance, "link", props);
        resource.instance = instance;
      }
      null === state.stylesheets && (state.stylesheets = /* @__PURE__ */ new Map());
      state.stylesheets.set(resource, hoistableRoot);
      (hoistableRoot = resource.state.preload) && 0 === (resource.state.loading & 3) && (state.count++, resource = onUnsuspend.bind(state), hoistableRoot.addEventListener("load", resource), hoistableRoot.addEventListener("error", resource));
    }
  }
  var estimatedBytesWithinLimit = 0;
  function waitForCommitToBeReady(state, timeoutOffset) {
    state.stylesheets && 0 === state.count && insertSuspendedStylesheets(state, state.stylesheets);
    return 0 < state.count || 0 < state.imgCount ? function(commit) {
      var stylesheetTimer = setTimeout(function() {
        state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets);
        if (state.unsuspend) {
          var unsuspend = state.unsuspend;
          state.unsuspend = null;
          unsuspend();
        }
      }, 6e4 + timeoutOffset);
      0 < state.imgBytes && 0 === estimatedBytesWithinLimit && (estimatedBytesWithinLimit = 62500 * estimateBandwidth());
      var imgTimer = setTimeout(
        function() {
          state.waitingForImages = false;
          if (0 === state.count && (state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets), state.unsuspend)) {
            var unsuspend = state.unsuspend;
            state.unsuspend = null;
            unsuspend();
          }
        },
        (state.imgBytes > estimatedBytesWithinLimit ? 50 : 800) + timeoutOffset
      );
      state.unsuspend = commit;
      return function() {
        state.unsuspend = null;
        clearTimeout(stylesheetTimer);
        clearTimeout(imgTimer);
      };
    } : null;
  }
  function onUnsuspend() {
    this.count--;
    if (0 === this.count && (0 === this.imgCount || !this.waitingForImages)) {
      if (this.stylesheets) insertSuspendedStylesheets(this, this.stylesheets);
      else if (this.unsuspend) {
        var unsuspend = this.unsuspend;
        this.unsuspend = null;
        unsuspend();
      }
    }
  }
  var precedencesByRoot = null;
  function insertSuspendedStylesheets(state, resources) {
    state.stylesheets = null;
    null !== state.unsuspend && (state.count++, precedencesByRoot = /* @__PURE__ */ new Map(), resources.forEach(insertStylesheetIntoRoot, state), precedencesByRoot = null, onUnsuspend.call(state));
  }
  function insertStylesheetIntoRoot(root2, resource) {
    if (!(resource.state.loading & 4)) {
      var precedences = precedencesByRoot.get(root2);
      if (precedences) var last = precedences.get(null);
      else {
        precedences = /* @__PURE__ */ new Map();
        precedencesByRoot.set(root2, precedences);
        for (var nodes = root2.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), i = 0; i < nodes.length; i++) {
          var node = nodes[i];
          if ("LINK" === node.nodeName || "not all" !== node.getAttribute("media"))
            precedences.set(node.dataset.precedence, node), last = node;
        }
        last && precedences.set(null, last);
      }
      nodes = resource.instance;
      node = nodes.getAttribute("data-precedence");
      i = precedences.get(node) || last;
      i === last && precedences.set(null, nodes);
      precedences.set(node, nodes);
      this.count++;
      last = onUnsuspend.bind(this);
      nodes.addEventListener("load", last);
      nodes.addEventListener("error", last);
      i ? i.parentNode.insertBefore(nodes, i.nextSibling) : (root2 = 9 === root2.nodeType ? root2.head : root2, root2.insertBefore(nodes, root2.firstChild));
      resource.state.loading |= 4;
    }
  }
  var HostTransitionContext = {
    $$typeof: REACT_CONTEXT_TYPE,
    Provider: null,
    Consumer: null,
    _currentValue: sharedNotPendingObject,
    _currentValue2: sharedNotPendingObject,
    _threadCount: 0
  };
  function FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState) {
    this.tag = 1;
    this.containerInfo = containerInfo;
    this.pingCache = this.current = this.pendingChildren = null;
    this.timeoutHandle = -1;
    this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null;
    this.callbackPriority = 0;
    this.expirationTimes = createLaneMap(-1);
    this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0;
    this.entanglements = createLaneMap(0);
    this.hiddenUpdates = createLaneMap(null);
    this.identifierPrefix = identifierPrefix;
    this.onUncaughtError = onUncaughtError;
    this.onCaughtError = onCaughtError;
    this.onRecoverableError = onRecoverableError;
    this.pooledCache = null;
    this.pooledCacheLanes = 0;
    this.formState = formState;
    this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function createFiberRoot(containerInfo, tag, hydrate, initialChildren, hydrationCallbacks, isStrictMode, identifierPrefix, formState, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator) {
    containerInfo = new FiberRootNode(
      containerInfo,
      tag,
      hydrate,
      identifierPrefix,
      onUncaughtError,
      onCaughtError,
      onRecoverableError,
      onDefaultTransitionIndicator,
      formState
    );
    tag = 1;
    true === isStrictMode && (tag |= 24);
    isStrictMode = createFiberImplClass(3, null, null, tag);
    containerInfo.current = isStrictMode;
    isStrictMode.stateNode = containerInfo;
    tag = createCache();
    tag.refCount++;
    containerInfo.pooledCache = tag;
    tag.refCount++;
    isStrictMode.memoizedState = {
      element: initialChildren,
      isDehydrated: hydrate,
      cache: tag
    };
    initializeUpdateQueue(isStrictMode);
    return containerInfo;
  }
  function getContextForSubtree(parentComponent) {
    if (!parentComponent) return emptyContextObject;
    parentComponent = emptyContextObject;
    return parentComponent;
  }
  function updateContainerImpl(rootFiber, lane, element, container, parentComponent, callback) {
    parentComponent = getContextForSubtree(parentComponent);
    null === container.context ? container.context = parentComponent : container.pendingContext = parentComponent;
    container = createUpdate(lane);
    container.payload = { element };
    callback = void 0 === callback ? null : callback;
    null !== callback && (container.callback = callback);
    element = enqueueUpdate(rootFiber, container, lane);
    null !== element && (scheduleUpdateOnFiber(element, rootFiber, lane), entangleTransitions(element, rootFiber, lane));
  }
  function markRetryLaneImpl(fiber, retryLane) {
    fiber = fiber.memoizedState;
    if (null !== fiber && null !== fiber.dehydrated) {
      var a = fiber.retryLane;
      fiber.retryLane = 0 !== a && a < retryLane ? a : retryLane;
    }
  }
  function markRetryLaneIfNotHydrated(fiber, retryLane) {
    markRetryLaneImpl(fiber, retryLane);
    (fiber = fiber.alternate) && markRetryLaneImpl(fiber, retryLane);
  }
  function attemptContinuousHydration(fiber) {
    if (13 === fiber.tag || 31 === fiber.tag) {
      var root2 = enqueueConcurrentRenderForLane(fiber, 67108864);
      null !== root2 && scheduleUpdateOnFiber(root2, fiber, 67108864);
      markRetryLaneIfNotHydrated(fiber, 67108864);
    }
  }
  function attemptHydrationAtCurrentPriority(fiber) {
    if (13 === fiber.tag || 31 === fiber.tag) {
      var lane = requestUpdateLane();
      lane = getBumpedLaneForHydrationByLane(lane);
      var root2 = enqueueConcurrentRenderForLane(fiber, lane);
      null !== root2 && scheduleUpdateOnFiber(root2, fiber, lane);
      markRetryLaneIfNotHydrated(fiber, lane);
    }
  }
  var _enabled = true;
  function dispatchDiscreteEvent(domEventName, eventSystemFlags, container, nativeEvent) {
    var prevTransition = ReactSharedInternals.T;
    ReactSharedInternals.T = null;
    var previousPriority = ReactDOMSharedInternals.p;
    try {
      ReactDOMSharedInternals.p = 2, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
    } finally {
      ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
    }
  }
  function dispatchContinuousEvent(domEventName, eventSystemFlags, container, nativeEvent) {
    var prevTransition = ReactSharedInternals.T;
    ReactSharedInternals.T = null;
    var previousPriority = ReactDOMSharedInternals.p;
    try {
      ReactDOMSharedInternals.p = 8, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
    } finally {
      ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
    }
  }
  function dispatchEvent(domEventName, eventSystemFlags, targetContainer, nativeEvent) {
    if (_enabled) {
      var blockedOn = findInstanceBlockingEvent(nativeEvent);
      if (null === blockedOn)
        dispatchEventForPluginEventSystem(
          domEventName,
          eventSystemFlags,
          nativeEvent,
          return_targetInst,
          targetContainer
        ), clearIfContinuousEvent(domEventName, nativeEvent);
      else if (queueIfContinuousEvent(
        blockedOn,
        domEventName,
        eventSystemFlags,
        targetContainer,
        nativeEvent
      ))
        nativeEvent.stopPropagation();
      else if (clearIfContinuousEvent(domEventName, nativeEvent), eventSystemFlags & 4 && -1 < discreteReplayableEvents.indexOf(domEventName)) {
        for (; null !== blockedOn; ) {
          var fiber = getInstanceFromNode(blockedOn);
          if (null !== fiber)
            switch (fiber.tag) {
              case 3:
                fiber = fiber.stateNode;
                if (fiber.current.memoizedState.isDehydrated) {
                  var lanes = getHighestPriorityLanes(fiber.pendingLanes);
                  if (0 !== lanes) {
                    var root2 = fiber;
                    root2.pendingLanes |= 2;
                    for (root2.entangledLanes |= 2; lanes; ) {
                      var lane = 1 << 31 - clz32(lanes);
                      root2.entanglements[1] |= lane;
                      lanes &= ~lane;
                    }
                    ensureRootIsScheduled(fiber);
                    0 === (executionContext & 6) && (workInProgressRootRenderTargetTime = now() + 500, flushSyncWorkAcrossRoots_impl(0));
                  }
                }
                break;
              case 31:
              case 13:
                root2 = enqueueConcurrentRenderForLane(fiber, 2), null !== root2 && scheduleUpdateOnFiber(root2, fiber, 2), flushSyncWork$1(), markRetryLaneIfNotHydrated(fiber, 2);
            }
          fiber = findInstanceBlockingEvent(nativeEvent);
          null === fiber && dispatchEventForPluginEventSystem(
            domEventName,
            eventSystemFlags,
            nativeEvent,
            return_targetInst,
            targetContainer
          );
          if (fiber === blockedOn) break;
          blockedOn = fiber;
        }
        null !== blockedOn && nativeEvent.stopPropagation();
      } else
        dispatchEventForPluginEventSystem(
          domEventName,
          eventSystemFlags,
          nativeEvent,
          null,
          targetContainer
        );
    }
  }
  function findInstanceBlockingEvent(nativeEvent) {
    nativeEvent = getEventTarget(nativeEvent);
    return findInstanceBlockingTarget(nativeEvent);
  }
  var return_targetInst = null;
  function findInstanceBlockingTarget(targetNode) {
    return_targetInst = null;
    targetNode = getClosestInstanceFromNode(targetNode);
    if (null !== targetNode) {
      var nearestMounted = getNearestMountedFiber(targetNode);
      if (null === nearestMounted) targetNode = null;
      else {
        var tag = nearestMounted.tag;
        if (13 === tag) {
          targetNode = getSuspenseInstanceFromFiber(nearestMounted);
          if (null !== targetNode) return targetNode;
          targetNode = null;
        } else if (31 === tag) {
          targetNode = getActivityInstanceFromFiber(nearestMounted);
          if (null !== targetNode) return targetNode;
          targetNode = null;
        } else if (3 === tag) {
          if (nearestMounted.stateNode.current.memoizedState.isDehydrated)
            return 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
          targetNode = null;
        } else nearestMounted !== targetNode && (targetNode = null);
      }
    }
    return_targetInst = targetNode;
    return null;
  }
  function getEventPriority(domEventName) {
    switch (domEventName) {
      case "beforetoggle":
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "resize":
      case "seeked":
      case "submit":
      case "toggle":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 2;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "scroll":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 8;
      case "message":
        switch (getCurrentPriorityLevel()) {
          case ImmediatePriority:
            return 2;
          case UserBlockingPriority:
            return 8;
          case NormalPriority$1:
          case LowPriority:
            return 32;
          case IdlePriority:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var hasScheduledReplayAttempt = false, queuedFocus = null, queuedDrag = null, queuedMouse = null, queuedPointers = /* @__PURE__ */ new Map(), queuedPointerCaptures = /* @__PURE__ */ new Map(), queuedExplicitHydrationTargets = [], discreteReplayableEvents = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function clearIfContinuousEvent(domEventName, nativeEvent) {
    switch (domEventName) {
      case "focusin":
      case "focusout":
        queuedFocus = null;
        break;
      case "dragenter":
      case "dragleave":
        queuedDrag = null;
        break;
      case "mouseover":
      case "mouseout":
        queuedMouse = null;
        break;
      case "pointerover":
      case "pointerout":
        queuedPointers.delete(nativeEvent.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        queuedPointerCaptures.delete(nativeEvent.pointerId);
    }
  }
  function accumulateOrCreateContinuousQueuedReplayableEvent(existingQueuedEvent, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
    if (null === existingQueuedEvent || existingQueuedEvent.nativeEvent !== nativeEvent)
      return existingQueuedEvent = {
        blockedOn,
        domEventName,
        eventSystemFlags,
        nativeEvent,
        targetContainers: [targetContainer]
      }, null !== blockedOn && (blockedOn = getInstanceFromNode(blockedOn), null !== blockedOn && attemptContinuousHydration(blockedOn)), existingQueuedEvent;
    existingQueuedEvent.eventSystemFlags |= eventSystemFlags;
    blockedOn = existingQueuedEvent.targetContainers;
    null !== targetContainer && -1 === blockedOn.indexOf(targetContainer) && blockedOn.push(targetContainer);
    return existingQueuedEvent;
  }
  function queueIfContinuousEvent(blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
    switch (domEventName) {
      case "focusin":
        return queuedFocus = accumulateOrCreateContinuousQueuedReplayableEvent(
          queuedFocus,
          blockedOn,
          domEventName,
          eventSystemFlags,
          targetContainer,
          nativeEvent
        ), true;
      case "dragenter":
        return queuedDrag = accumulateOrCreateContinuousQueuedReplayableEvent(
          queuedDrag,
          blockedOn,
          domEventName,
          eventSystemFlags,
          targetContainer,
          nativeEvent
        ), true;
      case "mouseover":
        return queuedMouse = accumulateOrCreateContinuousQueuedReplayableEvent(
          queuedMouse,
          blockedOn,
          domEventName,
          eventSystemFlags,
          targetContainer,
          nativeEvent
        ), true;
      case "pointerover":
        var pointerId = nativeEvent.pointerId;
        queuedPointers.set(
          pointerId,
          accumulateOrCreateContinuousQueuedReplayableEvent(
            queuedPointers.get(pointerId) || null,
            blockedOn,
            domEventName,
            eventSystemFlags,
            targetContainer,
            nativeEvent
          )
        );
        return true;
      case "gotpointercapture":
        return pointerId = nativeEvent.pointerId, queuedPointerCaptures.set(
          pointerId,
          accumulateOrCreateContinuousQueuedReplayableEvent(
            queuedPointerCaptures.get(pointerId) || null,
            blockedOn,
            domEventName,
            eventSystemFlags,
            targetContainer,
            nativeEvent
          )
        ), true;
    }
    return false;
  }
  function attemptExplicitHydrationTarget(queuedTarget) {
    var targetInst = getClosestInstanceFromNode(queuedTarget.target);
    if (null !== targetInst) {
      var nearestMounted = getNearestMountedFiber(targetInst);
      if (null !== nearestMounted) {
        if (targetInst = nearestMounted.tag, 13 === targetInst) {
          if (targetInst = getSuspenseInstanceFromFiber(nearestMounted), null !== targetInst) {
            queuedTarget.blockedOn = targetInst;
            runWithPriority(queuedTarget.priority, function() {
              attemptHydrationAtCurrentPriority(nearestMounted);
            });
            return;
          }
        } else if (31 === targetInst) {
          if (targetInst = getActivityInstanceFromFiber(nearestMounted), null !== targetInst) {
            queuedTarget.blockedOn = targetInst;
            runWithPriority(queuedTarget.priority, function() {
              attemptHydrationAtCurrentPriority(nearestMounted);
            });
            return;
          }
        } else if (3 === targetInst && nearestMounted.stateNode.current.memoizedState.isDehydrated) {
          queuedTarget.blockedOn = 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
          return;
        }
      }
    }
    queuedTarget.blockedOn = null;
  }
  function attemptReplayContinuousQueuedEvent(queuedEvent) {
    if (null !== queuedEvent.blockedOn) return false;
    for (var targetContainers = queuedEvent.targetContainers; 0 < targetContainers.length; ) {
      var nextBlockedOn = findInstanceBlockingEvent(queuedEvent.nativeEvent);
      if (null === nextBlockedOn) {
        nextBlockedOn = queuedEvent.nativeEvent;
        var nativeEventClone = new nextBlockedOn.constructor(
          nextBlockedOn.type,
          nextBlockedOn
        );
        currentReplayingEvent = nativeEventClone;
        nextBlockedOn.target.dispatchEvent(nativeEventClone);
        currentReplayingEvent = null;
      } else
        return targetContainers = getInstanceFromNode(nextBlockedOn), null !== targetContainers && attemptContinuousHydration(targetContainers), queuedEvent.blockedOn = nextBlockedOn, false;
      targetContainers.shift();
    }
    return true;
  }
  function attemptReplayContinuousQueuedEventInMap(queuedEvent, key, map) {
    attemptReplayContinuousQueuedEvent(queuedEvent) && map.delete(key);
  }
  function replayUnblockedEvents() {
    hasScheduledReplayAttempt = false;
    null !== queuedFocus && attemptReplayContinuousQueuedEvent(queuedFocus) && (queuedFocus = null);
    null !== queuedDrag && attemptReplayContinuousQueuedEvent(queuedDrag) && (queuedDrag = null);
    null !== queuedMouse && attemptReplayContinuousQueuedEvent(queuedMouse) && (queuedMouse = null);
    queuedPointers.forEach(attemptReplayContinuousQueuedEventInMap);
    queuedPointerCaptures.forEach(attemptReplayContinuousQueuedEventInMap);
  }
  function scheduleCallbackIfUnblocked(queuedEvent, unblocked) {
    queuedEvent.blockedOn === unblocked && (queuedEvent.blockedOn = null, hasScheduledReplayAttempt || (hasScheduledReplayAttempt = true, Scheduler.unstable_scheduleCallback(
      Scheduler.unstable_NormalPriority,
      replayUnblockedEvents
    )));
  }
  var lastScheduledReplayQueue = null;
  function scheduleReplayQueueIfNeeded(formReplayingQueue) {
    lastScheduledReplayQueue !== formReplayingQueue && (lastScheduledReplayQueue = formReplayingQueue, Scheduler.unstable_scheduleCallback(
      Scheduler.unstable_NormalPriority,
      function() {
        lastScheduledReplayQueue === formReplayingQueue && (lastScheduledReplayQueue = null);
        for (var i = 0; i < formReplayingQueue.length; i += 3) {
          var form = formReplayingQueue[i], submitterOrAction = formReplayingQueue[i + 1], formData = formReplayingQueue[i + 2];
          if ("function" !== typeof submitterOrAction)
            if (null === findInstanceBlockingTarget(submitterOrAction || form))
              continue;
            else break;
          var formInst = getInstanceFromNode(form);
          null !== formInst && (formReplayingQueue.splice(i, 3), i -= 3, startHostTransition(
            formInst,
            {
              pending: true,
              data: formData,
              method: form.method,
              action: submitterOrAction
            },
            submitterOrAction,
            formData
          ));
        }
      }
    ));
  }
  function retryIfBlockedOn(unblocked) {
    function unblock(queuedEvent) {
      return scheduleCallbackIfUnblocked(queuedEvent, unblocked);
    }
    null !== queuedFocus && scheduleCallbackIfUnblocked(queuedFocus, unblocked);
    null !== queuedDrag && scheduleCallbackIfUnblocked(queuedDrag, unblocked);
    null !== queuedMouse && scheduleCallbackIfUnblocked(queuedMouse, unblocked);
    queuedPointers.forEach(unblock);
    queuedPointerCaptures.forEach(unblock);
    for (var i = 0; i < queuedExplicitHydrationTargets.length; i++) {
      var queuedTarget = queuedExplicitHydrationTargets[i];
      queuedTarget.blockedOn === unblocked && (queuedTarget.blockedOn = null);
    }
    for (; 0 < queuedExplicitHydrationTargets.length && (i = queuedExplicitHydrationTargets[0], null === i.blockedOn); )
      attemptExplicitHydrationTarget(i), null === i.blockedOn && queuedExplicitHydrationTargets.shift();
    i = (unblocked.ownerDocument || unblocked).$$reactFormReplay;
    if (null != i)
      for (queuedTarget = 0; queuedTarget < i.length; queuedTarget += 3) {
        var form = i[queuedTarget], submitterOrAction = i[queuedTarget + 1], formProps = form[internalPropsKey] || null;
        if ("function" === typeof submitterOrAction)
          formProps || scheduleReplayQueueIfNeeded(i);
        else if (formProps) {
          var action = null;
          if (submitterOrAction && submitterOrAction.hasAttribute("formAction"))
            if (form = submitterOrAction, formProps = submitterOrAction[internalPropsKey] || null)
              action = formProps.formAction;
            else {
              if (null !== findInstanceBlockingTarget(form)) continue;
            }
          else action = formProps.action;
          "function" === typeof action ? i[queuedTarget + 1] = action : (i.splice(queuedTarget, 3), queuedTarget -= 3);
          scheduleReplayQueueIfNeeded(i);
        }
      }
  }
  function defaultOnDefaultTransitionIndicator() {
    function handleNavigate(event) {
      event.canIntercept && "react-transition" === event.info && event.intercept({
        handler: function() {
          return new Promise(function(resolve) {
            return pendingResolve = resolve;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function handleNavigateComplete() {
      null !== pendingResolve && (pendingResolve(), pendingResolve = null);
      isCancelled || setTimeout(startFakeNavigation, 20);
    }
    function startFakeNavigation() {
      if (!isCancelled && !navigation.transition) {
        var currentEntry = navigation.currentEntry;
        currentEntry && null != currentEntry.url && navigation.navigate(currentEntry.url, {
          state: currentEntry.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if ("object" === typeof navigation) {
      var isCancelled = false, pendingResolve = null;
      navigation.addEventListener("navigate", handleNavigate);
      navigation.addEventListener("navigatesuccess", handleNavigateComplete);
      navigation.addEventListener("navigateerror", handleNavigateComplete);
      setTimeout(startFakeNavigation, 100);
      return function() {
        isCancelled = true;
        navigation.removeEventListener("navigate", handleNavigate);
        navigation.removeEventListener("navigatesuccess", handleNavigateComplete);
        navigation.removeEventListener("navigateerror", handleNavigateComplete);
        null !== pendingResolve && (pendingResolve(), pendingResolve = null);
      };
    }
  }
  function ReactDOMRoot(internalRoot) {
    this._internalRoot = internalRoot;
  }
  ReactDOMHydrationRoot.prototype.render = ReactDOMRoot.prototype.render = function(children) {
    var root2 = this._internalRoot;
    if (null === root2) throw Error(formatProdErrorMessage(409));
    var current = root2.current, lane = requestUpdateLane();
    updateContainerImpl(current, lane, children, root2, null, null);
  };
  ReactDOMHydrationRoot.prototype.unmount = ReactDOMRoot.prototype.unmount = function() {
    var root2 = this._internalRoot;
    if (null !== root2) {
      this._internalRoot = null;
      var container = root2.containerInfo;
      updateContainerImpl(root2.current, 2, null, root2, null, null);
      flushSyncWork$1();
      container[internalContainerInstanceKey] = null;
    }
  };
  function ReactDOMHydrationRoot(internalRoot) {
    this._internalRoot = internalRoot;
  }
  ReactDOMHydrationRoot.prototype.unstable_scheduleHydration = function(target) {
    if (target) {
      var updatePriority = resolveUpdatePriority();
      target = { blockedOn: null, target, priority: updatePriority };
      for (var i = 0; i < queuedExplicitHydrationTargets.length && 0 !== updatePriority && updatePriority < queuedExplicitHydrationTargets[i].priority; i++) ;
      queuedExplicitHydrationTargets.splice(i, 0, target);
      0 === i && attemptExplicitHydrationTarget(target);
    }
  };
  var isomorphicReactPackageVersion$jscomp$inline_1840 = React2.version;
  if ("19.2.7" !== isomorphicReactPackageVersion$jscomp$inline_1840)
    throw Error(
      formatProdErrorMessage(
        527,
        isomorphicReactPackageVersion$jscomp$inline_1840,
        "19.2.7"
      )
    );
  ReactDOMSharedInternals.findDOMNode = function(componentOrElement) {
    var fiber = componentOrElement._reactInternals;
    if (void 0 === fiber) {
      if ("function" === typeof componentOrElement.render)
        throw Error(formatProdErrorMessage(188));
      componentOrElement = Object.keys(componentOrElement).join(",");
      throw Error(formatProdErrorMessage(268, componentOrElement));
    }
    componentOrElement = findCurrentFiberUsingSlowPath(fiber);
    componentOrElement = null !== componentOrElement ? findCurrentHostFiberImpl(componentOrElement) : null;
    componentOrElement = null === componentOrElement ? null : componentOrElement.stateNode;
    return componentOrElement;
  };
  var internals$jscomp$inline_2347 = {
    bundleType: 0,
    version: "19.2.7",
    rendererPackageName: "react-dom",
    currentDispatcherRef: ReactSharedInternals,
    reconcilerVersion: "19.2.7"
  };
  if ("undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__) {
    var hook$jscomp$inline_2348 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!hook$jscomp$inline_2348.isDisabled && hook$jscomp$inline_2348.supportsFiber)
      try {
        rendererID = hook$jscomp$inline_2348.inject(
          internals$jscomp$inline_2347
        ), injectedHook = hook$jscomp$inline_2348;
      } catch (err) {
      }
  }
  reactDomClient_production.createRoot = function(container, options2) {
    if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
    var isStrictMode = false, identifierPrefix = "", onUncaughtError = defaultOnUncaughtError, onCaughtError = defaultOnCaughtError, onRecoverableError = defaultOnRecoverableError;
    null !== options2 && void 0 !== options2 && (true === options2.unstable_strictMode && (isStrictMode = true), void 0 !== options2.identifierPrefix && (identifierPrefix = options2.identifierPrefix), void 0 !== options2.onUncaughtError && (onUncaughtError = options2.onUncaughtError), void 0 !== options2.onCaughtError && (onCaughtError = options2.onCaughtError), void 0 !== options2.onRecoverableError && (onRecoverableError = options2.onRecoverableError));
    options2 = createFiberRoot(
      container,
      1,
      false,
      null,
      null,
      isStrictMode,
      identifierPrefix,
      null,
      onUncaughtError,
      onCaughtError,
      onRecoverableError,
      defaultOnDefaultTransitionIndicator
    );
    container[internalContainerInstanceKey] = options2.current;
    listenToAllSupportedEvents(container);
    return new ReactDOMRoot(options2);
  };
  reactDomClient_production.hydrateRoot = function(container, initialChildren, options2) {
    if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
    var isStrictMode = false, identifierPrefix = "", onUncaughtError = defaultOnUncaughtError, onCaughtError = defaultOnCaughtError, onRecoverableError = defaultOnRecoverableError, formState = null;
    null !== options2 && void 0 !== options2 && (true === options2.unstable_strictMode && (isStrictMode = true), void 0 !== options2.identifierPrefix && (identifierPrefix = options2.identifierPrefix), void 0 !== options2.onUncaughtError && (onUncaughtError = options2.onUncaughtError), void 0 !== options2.onCaughtError && (onCaughtError = options2.onCaughtError), void 0 !== options2.onRecoverableError && (onRecoverableError = options2.onRecoverableError), void 0 !== options2.formState && (formState = options2.formState));
    initialChildren = createFiberRoot(
      container,
      1,
      true,
      initialChildren,
      null != options2 ? options2 : null,
      isStrictMode,
      identifierPrefix,
      formState,
      onUncaughtError,
      onCaughtError,
      onRecoverableError,
      defaultOnDefaultTransitionIndicator
    );
    initialChildren.context = getContextForSubtree(null);
    options2 = initialChildren.current;
    isStrictMode = requestUpdateLane();
    isStrictMode = getBumpedLaneForHydrationByLane(isStrictMode);
    identifierPrefix = createUpdate(isStrictMode);
    identifierPrefix.callback = null;
    enqueueUpdate(options2, identifierPrefix, isStrictMode);
    options2 = isStrictMode;
    initialChildren.current.lanes = options2;
    markRootUpdated$1(initialChildren, options2);
    ensureRootIsScheduled(initialChildren);
    container[internalContainerInstanceKey] = initialChildren.current;
    listenToAllSupportedEvents(container);
    return new ReactDOMHydrationRoot(initialChildren);
  };
  reactDomClient_production.version = "19.2.7";
  return reactDomClient_production;
}
var hasRequiredClient;
function requireClient() {
  if (hasRequiredClient) return client.exports;
  hasRequiredClient = 1;
  function checkDCE() {
    if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") {
      return;
    }
    try {
      __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
    } catch (err) {
      console.error(err);
    }
  }
  {
    checkDCE();
    client.exports = requireReactDomClient_production();
  }
  return client.exports;
}
var clientExports = requireClient();
const ReactDOM = /* @__PURE__ */ getDefaultExportFromCjs(clientExports);
var reactExports = requireReact();
const React = /* @__PURE__ */ getDefaultExportFromCjs(reactExports);
var reactDomExports = requireReactDom();
function useCombinedRefs() {
  for (var _len = arguments.length, refs = new Array(_len), _key = 0; _key < _len; _key++) {
    refs[_key] = arguments[_key];
  }
  return reactExports.useMemo(
    () => (node) => {
      refs.forEach((ref) => ref(node));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    refs
  );
}
const canUseDOM = typeof window !== "undefined" && typeof window.document !== "undefined" && typeof window.document.createElement !== "undefined";
function isWindow(element) {
  const elementString = Object.prototype.toString.call(element);
  return elementString === "[object Window]" || // In Electron context the Window object serializes to [object global]
  elementString === "[object global]";
}
function isNode(node) {
  return "nodeType" in node;
}
function getWindow(target) {
  var _target$ownerDocument, _target$ownerDocument2;
  if (!target) {
    return window;
  }
  if (isWindow(target)) {
    return target;
  }
  if (!isNode(target)) {
    return window;
  }
  return (_target$ownerDocument = (_target$ownerDocument2 = target.ownerDocument) == null ? void 0 : _target$ownerDocument2.defaultView) != null ? _target$ownerDocument : window;
}
function isDocument(node) {
  const {
    Document
  } = getWindow(node);
  return node instanceof Document;
}
function isHTMLElement(node) {
  if (isWindow(node)) {
    return false;
  }
  return node instanceof getWindow(node).HTMLElement;
}
function isSVGElement(node) {
  return node instanceof getWindow(node).SVGElement;
}
function getOwnerDocument(target) {
  if (!target) {
    return document;
  }
  if (isWindow(target)) {
    return target.document;
  }
  if (!isNode(target)) {
    return document;
  }
  if (isDocument(target)) {
    return target;
  }
  if (isHTMLElement(target) || isSVGElement(target)) {
    return target.ownerDocument;
  }
  return document;
}
const useIsomorphicLayoutEffect = canUseDOM ? reactExports.useLayoutEffect : reactExports.useEffect;
function useEvent(handler) {
  const handlerRef = reactExports.useRef(handler);
  useIsomorphicLayoutEffect(() => {
    handlerRef.current = handler;
  });
  return reactExports.useCallback(function() {
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    return handlerRef.current == null ? void 0 : handlerRef.current(...args);
  }, []);
}
function useInterval() {
  const intervalRef = reactExports.useRef(null);
  const set = reactExports.useCallback((listener, duration) => {
    intervalRef.current = setInterval(listener, duration);
  }, []);
  const clear = reactExports.useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);
  return [set, clear];
}
function useLatestValue(value, dependencies) {
  if (dependencies === void 0) {
    dependencies = [value];
  }
  const valueRef = reactExports.useRef(value);
  useIsomorphicLayoutEffect(() => {
    if (valueRef.current !== value) {
      valueRef.current = value;
    }
  }, dependencies);
  return valueRef;
}
function useLazyMemo(callback, dependencies) {
  const valueRef = reactExports.useRef();
  return reactExports.useMemo(
    () => {
      const newValue = callback(valueRef.current);
      valueRef.current = newValue;
      return newValue;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [...dependencies]
  );
}
function useNodeRef(onChange) {
  const onChangeHandler = useEvent(onChange);
  const node = reactExports.useRef(null);
  const setNodeRef = reactExports.useCallback(
    (element) => {
      if (element !== node.current) {
        onChangeHandler == null ? void 0 : onChangeHandler(element, node.current);
      }
      node.current = element;
    },
    //eslint-disable-next-line
    []
  );
  return [node, setNodeRef];
}
function usePrevious(value) {
  const ref = reactExports.useRef();
  reactExports.useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current;
}
let ids = {};
function useUniqueId(prefix, value) {
  return reactExports.useMemo(() => {
    if (value) {
      return value;
    }
    const id = ids[prefix] == null ? 0 : ids[prefix] + 1;
    ids[prefix] = id;
    return prefix + "-" + id;
  }, [prefix, value]);
}
function createAdjustmentFn(modifier) {
  return function(object) {
    for (var _len = arguments.length, adjustments = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
      adjustments[_key - 1] = arguments[_key];
    }
    return adjustments.reduce((accumulator, adjustment) => {
      const entries = Object.entries(adjustment);
      for (const [key, valueAdjustment] of entries) {
        const value = accumulator[key];
        if (value != null) {
          accumulator[key] = value + modifier * valueAdjustment;
        }
      }
      return accumulator;
    }, {
      ...object
    });
  };
}
const add = /* @__PURE__ */ createAdjustmentFn(1);
const subtract = /* @__PURE__ */ createAdjustmentFn(-1);
function hasViewportRelativeCoordinates(event) {
  return "clientX" in event && "clientY" in event;
}
function isKeyboardEvent(event) {
  if (!event) {
    return false;
  }
  const {
    KeyboardEvent
  } = getWindow(event.target);
  return KeyboardEvent && event instanceof KeyboardEvent;
}
function isTouchEvent(event) {
  if (!event) {
    return false;
  }
  const {
    TouchEvent
  } = getWindow(event.target);
  return TouchEvent && event instanceof TouchEvent;
}
function getEventCoordinates(event) {
  if (isTouchEvent(event)) {
    if (event.touches && event.touches.length) {
      const {
        clientX: x,
        clientY: y
      } = event.touches[0];
      return {
        x,
        y
      };
    } else if (event.changedTouches && event.changedTouches.length) {
      const {
        clientX: x,
        clientY: y
      } = event.changedTouches[0];
      return {
        x,
        y
      };
    }
  }
  if (hasViewportRelativeCoordinates(event)) {
    return {
      x: event.clientX,
      y: event.clientY
    };
  }
  return null;
}
const CSS = /* @__PURE__ */ Object.freeze({
  Translate: {
    toString(transform) {
      if (!transform) {
        return;
      }
      const {
        x,
        y
      } = transform;
      return "translate3d(" + (x ? Math.round(x) : 0) + "px, " + (y ? Math.round(y) : 0) + "px, 0)";
    }
  },
  Scale: {
    toString(transform) {
      if (!transform) {
        return;
      }
      const {
        scaleX,
        scaleY
      } = transform;
      return "scaleX(" + scaleX + ") scaleY(" + scaleY + ")";
    }
  },
  Transform: {
    toString(transform) {
      if (!transform) {
        return;
      }
      return [CSS.Translate.toString(transform), CSS.Scale.toString(transform)].join(" ");
    }
  },
  Transition: {
    toString(_ref) {
      let {
        property,
        duration,
        easing
      } = _ref;
      return property + " " + duration + "ms " + easing;
    }
  }
});
const SELECTOR = "a,frame,iframe,input:not([type=hidden]):not(:disabled),select:not(:disabled),textarea:not(:disabled),button:not(:disabled),*[tabindex]";
function findFirstFocusableNode(element) {
  if (element.matches(SELECTOR)) {
    return element;
  }
  return element.querySelector(SELECTOR);
}
const hiddenStyles = {
  display: "none"
};
function HiddenText(_ref) {
  let {
    id,
    value
  } = _ref;
  return React.createElement("div", {
    id,
    style: hiddenStyles
  }, value);
}
function LiveRegion(_ref) {
  let {
    id,
    announcement,
    ariaLiveType = "assertive"
  } = _ref;
  const visuallyHidden = {
    position: "fixed",
    top: 0,
    left: 0,
    width: 1,
    height: 1,
    margin: -1,
    border: 0,
    padding: 0,
    overflow: "hidden",
    clip: "rect(0 0 0 0)",
    clipPath: "inset(100%)",
    whiteSpace: "nowrap"
  };
  return React.createElement("div", {
    id,
    style: visuallyHidden,
    role: "status",
    "aria-live": ariaLiveType,
    "aria-atomic": true
  }, announcement);
}
function useAnnouncement() {
  const [announcement, setAnnouncement] = reactExports.useState("");
  const announce = reactExports.useCallback((value) => {
    if (value != null) {
      setAnnouncement(value);
    }
  }, []);
  return {
    announce,
    announcement
  };
}
const DndMonitorContext = /* @__PURE__ */ reactExports.createContext(null);
function useDndMonitor(listener) {
  const registerListener = reactExports.useContext(DndMonitorContext);
  reactExports.useEffect(() => {
    if (!registerListener) {
      throw new Error("useDndMonitor must be used within a children of <DndContext>");
    }
    const unsubscribe = registerListener(listener);
    return unsubscribe;
  }, [listener, registerListener]);
}
function useDndMonitorProvider() {
  const [listeners] = reactExports.useState(() => /* @__PURE__ */ new Set());
  const registerListener = reactExports.useCallback((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, [listeners]);
  const dispatch = reactExports.useCallback((_ref) => {
    let {
      type,
      event
    } = _ref;
    listeners.forEach((listener) => {
      var _listener$type;
      return (_listener$type = listener[type]) == null ? void 0 : _listener$type.call(listener, event);
    });
  }, [listeners]);
  return [dispatch, registerListener];
}
const defaultScreenReaderInstructions = {
  draggable: "\n    To pick up a draggable item, press the space bar.\n    While dragging, use the arrow keys to move the item.\n    Press space again to drop the item in its new position, or press escape to cancel.\n  "
};
const defaultAnnouncements = {
  onDragStart(_ref) {
    let {
      active
    } = _ref;
    return "Picked up draggable item " + active.id + ".";
  },
  onDragOver(_ref2) {
    let {
      active,
      over
    } = _ref2;
    if (over) {
      return "Draggable item " + active.id + " was moved over droppable area " + over.id + ".";
    }
    return "Draggable item " + active.id + " is no longer over a droppable area.";
  },
  onDragEnd(_ref3) {
    let {
      active,
      over
    } = _ref3;
    if (over) {
      return "Draggable item " + active.id + " was dropped over droppable area " + over.id;
    }
    return "Draggable item " + active.id + " was dropped.";
  },
  onDragCancel(_ref4) {
    let {
      active
    } = _ref4;
    return "Dragging was cancelled. Draggable item " + active.id + " was dropped.";
  }
};
function Accessibility(_ref) {
  let {
    announcements = defaultAnnouncements,
    container,
    hiddenTextDescribedById,
    screenReaderInstructions = defaultScreenReaderInstructions
  } = _ref;
  const {
    announce,
    announcement
  } = useAnnouncement();
  const liveRegionId = useUniqueId("DndLiveRegion");
  const [mounted, setMounted] = reactExports.useState(false);
  reactExports.useEffect(() => {
    setMounted(true);
  }, []);
  useDndMonitor(reactExports.useMemo(() => ({
    onDragStart(_ref2) {
      let {
        active
      } = _ref2;
      announce(announcements.onDragStart({
        active
      }));
    },
    onDragMove(_ref3) {
      let {
        active,
        over
      } = _ref3;
      if (announcements.onDragMove) {
        announce(announcements.onDragMove({
          active,
          over
        }));
      }
    },
    onDragOver(_ref4) {
      let {
        active,
        over
      } = _ref4;
      announce(announcements.onDragOver({
        active,
        over
      }));
    },
    onDragEnd(_ref5) {
      let {
        active,
        over
      } = _ref5;
      announce(announcements.onDragEnd({
        active,
        over
      }));
    },
    onDragCancel(_ref6) {
      let {
        active,
        over
      } = _ref6;
      announce(announcements.onDragCancel({
        active,
        over
      }));
    }
  }), [announce, announcements]));
  if (!mounted) {
    return null;
  }
  const markup = React.createElement(React.Fragment, null, React.createElement(HiddenText, {
    id: hiddenTextDescribedById,
    value: screenReaderInstructions.draggable
  }), React.createElement(LiveRegion, {
    id: liveRegionId,
    announcement
  }));
  return container ? reactDomExports.createPortal(markup, container) : markup;
}
var Action;
(function(Action2) {
  Action2["DragStart"] = "dragStart";
  Action2["DragMove"] = "dragMove";
  Action2["DragEnd"] = "dragEnd";
  Action2["DragCancel"] = "dragCancel";
  Action2["DragOver"] = "dragOver";
  Action2["RegisterDroppable"] = "registerDroppable";
  Action2["SetDroppableDisabled"] = "setDroppableDisabled";
  Action2["UnregisterDroppable"] = "unregisterDroppable";
})(Action || (Action = {}));
function noop() {
}
function useSensor(sensor, options) {
  return reactExports.useMemo(
    () => ({
      sensor,
      options: options != null ? options : {}
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sensor, options]
  );
}
function useSensors() {
  for (var _len = arguments.length, sensors = new Array(_len), _key = 0; _key < _len; _key++) {
    sensors[_key] = arguments[_key];
  }
  return reactExports.useMemo(
    () => [...sensors].filter((sensor) => sensor != null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [...sensors]
  );
}
const defaultCoordinates = /* @__PURE__ */ Object.freeze({
  x: 0,
  y: 0
});
function distanceBetween(p1, p2) {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}
function sortCollisionsAsc(_ref, _ref2) {
  let {
    data: {
      value: a
    }
  } = _ref;
  let {
    data: {
      value: b
    }
  } = _ref2;
  return a - b;
}
function sortCollisionsDesc(_ref3, _ref4) {
  let {
    data: {
      value: a
    }
  } = _ref3;
  let {
    data: {
      value: b
    }
  } = _ref4;
  return b - a;
}
function getFirstCollision(collisions, property) {
  if (!collisions || collisions.length === 0) {
    return null;
  }
  const [firstCollision] = collisions;
  return firstCollision[property];
}
function centerOfRectangle(rect, left, top) {
  if (left === void 0) {
    left = rect.left;
  }
  if (top === void 0) {
    top = rect.top;
  }
  return {
    x: left + rect.width * 0.5,
    y: top + rect.height * 0.5
  };
}
const closestCenter = (_ref) => {
  let {
    collisionRect,
    droppableRects,
    droppableContainers
  } = _ref;
  const centerRect = centerOfRectangle(collisionRect, collisionRect.left, collisionRect.top);
  const collisions = [];
  for (const droppableContainer of droppableContainers) {
    const {
      id
    } = droppableContainer;
    const rect = droppableRects.get(id);
    if (rect) {
      const distBetween = distanceBetween(centerOfRectangle(rect), centerRect);
      collisions.push({
        id,
        data: {
          droppableContainer,
          value: distBetween
        }
      });
    }
  }
  return collisions.sort(sortCollisionsAsc);
};
function getIntersectionRatio(entry, target) {
  const top = Math.max(target.top, entry.top);
  const left = Math.max(target.left, entry.left);
  const right = Math.min(target.left + target.width, entry.left + entry.width);
  const bottom = Math.min(target.top + target.height, entry.top + entry.height);
  const width = right - left;
  const height = bottom - top;
  if (left < right && top < bottom) {
    const targetArea = target.width * target.height;
    const entryArea = entry.width * entry.height;
    const intersectionArea = width * height;
    const intersectionRatio = intersectionArea / (targetArea + entryArea - intersectionArea);
    return Number(intersectionRatio.toFixed(4));
  }
  return 0;
}
const rectIntersection = (_ref) => {
  let {
    collisionRect,
    droppableRects,
    droppableContainers
  } = _ref;
  const collisions = [];
  for (const droppableContainer of droppableContainers) {
    const {
      id
    } = droppableContainer;
    const rect = droppableRects.get(id);
    if (rect) {
      const intersectionRatio = getIntersectionRatio(rect, collisionRect);
      if (intersectionRatio > 0) {
        collisions.push({
          id,
          data: {
            droppableContainer,
            value: intersectionRatio
          }
        });
      }
    }
  }
  return collisions.sort(sortCollisionsDesc);
};
function adjustScale(transform, rect1, rect2) {
  return {
    ...transform,
    scaleX: rect1 && rect2 ? rect1.width / rect2.width : 1,
    scaleY: rect1 && rect2 ? rect1.height / rect2.height : 1
  };
}
function getRectDelta(rect1, rect2) {
  return rect1 && rect2 ? {
    x: rect1.left - rect2.left,
    y: rect1.top - rect2.top
  } : defaultCoordinates;
}
function createRectAdjustmentFn(modifier) {
  return function adjustClientRect(rect) {
    for (var _len = arguments.length, adjustments = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
      adjustments[_key - 1] = arguments[_key];
    }
    return adjustments.reduce((acc, adjustment) => ({
      ...acc,
      top: acc.top + modifier * adjustment.y,
      bottom: acc.bottom + modifier * adjustment.y,
      left: acc.left + modifier * adjustment.x,
      right: acc.right + modifier * adjustment.x
    }), {
      ...rect
    });
  };
}
const getAdjustedRect = /* @__PURE__ */ createRectAdjustmentFn(1);
function parseTransform(transform) {
  if (transform.startsWith("matrix3d(")) {
    const transformArray = transform.slice(9, -1).split(/, /);
    return {
      x: +transformArray[12],
      y: +transformArray[13],
      scaleX: +transformArray[0],
      scaleY: +transformArray[5]
    };
  } else if (transform.startsWith("matrix(")) {
    const transformArray = transform.slice(7, -1).split(/, /);
    return {
      x: +transformArray[4],
      y: +transformArray[5],
      scaleX: +transformArray[0],
      scaleY: +transformArray[3]
    };
  }
  return null;
}
function inverseTransform(rect, transform, transformOrigin) {
  const parsedTransform = parseTransform(transform);
  if (!parsedTransform) {
    return rect;
  }
  const {
    scaleX,
    scaleY,
    x: translateX,
    y: translateY
  } = parsedTransform;
  const x = rect.left - translateX - (1 - scaleX) * parseFloat(transformOrigin);
  const y = rect.top - translateY - (1 - scaleY) * parseFloat(transformOrigin.slice(transformOrigin.indexOf(" ") + 1));
  const w = scaleX ? rect.width / scaleX : rect.width;
  const h = scaleY ? rect.height / scaleY : rect.height;
  return {
    width: w,
    height: h,
    top: y,
    right: x + w,
    bottom: y + h,
    left: x
  };
}
const defaultOptions = {
  ignoreTransform: false
};
function getClientRect(element, options) {
  if (options === void 0) {
    options = defaultOptions;
  }
  let rect = element.getBoundingClientRect();
  if (options.ignoreTransform) {
    const {
      transform,
      transformOrigin
    } = getWindow(element).getComputedStyle(element);
    if (transform) {
      rect = inverseTransform(rect, transform, transformOrigin);
    }
  }
  const {
    top,
    left,
    width,
    height,
    bottom,
    right
  } = rect;
  return {
    top,
    left,
    width,
    height,
    bottom,
    right
  };
}
function getTransformAgnosticClientRect(element) {
  return getClientRect(element, {
    ignoreTransform: true
  });
}
function getWindowClientRect(element) {
  const width = element.innerWidth;
  const height = element.innerHeight;
  return {
    top: 0,
    left: 0,
    right: width,
    bottom: height,
    width,
    height
  };
}
function isFixed(node, computedStyle) {
  if (computedStyle === void 0) {
    computedStyle = getWindow(node).getComputedStyle(node);
  }
  return computedStyle.position === "fixed";
}
function isScrollable(element, computedStyle) {
  if (computedStyle === void 0) {
    computedStyle = getWindow(element).getComputedStyle(element);
  }
  const overflowRegex = /(auto|scroll|overlay)/;
  const properties2 = ["overflow", "overflowX", "overflowY"];
  return properties2.some((property) => {
    const value = computedStyle[property];
    return typeof value === "string" ? overflowRegex.test(value) : false;
  });
}
function getScrollableAncestors(element, limit) {
  const scrollParents = [];
  function findScrollableAncestors(node) {
    if (limit != null && scrollParents.length >= limit) {
      return scrollParents;
    }
    if (!node) {
      return scrollParents;
    }
    if (isDocument(node) && node.scrollingElement != null && !scrollParents.includes(node.scrollingElement)) {
      scrollParents.push(node.scrollingElement);
      return scrollParents;
    }
    if (!isHTMLElement(node) || isSVGElement(node)) {
      return scrollParents;
    }
    if (scrollParents.includes(node)) {
      return scrollParents;
    }
    const computedStyle = getWindow(element).getComputedStyle(node);
    if (node !== element) {
      if (isScrollable(node, computedStyle)) {
        scrollParents.push(node);
      }
    }
    if (isFixed(node, computedStyle)) {
      return scrollParents;
    }
    return findScrollableAncestors(node.parentNode);
  }
  if (!element) {
    return scrollParents;
  }
  return findScrollableAncestors(element);
}
function getFirstScrollableAncestor(node) {
  const [firstScrollableAncestor] = getScrollableAncestors(node, 1);
  return firstScrollableAncestor != null ? firstScrollableAncestor : null;
}
function getScrollableElement(element) {
  if (!canUseDOM || !element) {
    return null;
  }
  if (isWindow(element)) {
    return element;
  }
  if (!isNode(element)) {
    return null;
  }
  if (isDocument(element) || element === getOwnerDocument(element).scrollingElement) {
    return window;
  }
  if (isHTMLElement(element)) {
    return element;
  }
  return null;
}
function getScrollXCoordinate(element) {
  if (isWindow(element)) {
    return element.scrollX;
  }
  return element.scrollLeft;
}
function getScrollYCoordinate(element) {
  if (isWindow(element)) {
    return element.scrollY;
  }
  return element.scrollTop;
}
function getScrollCoordinates(element) {
  return {
    x: getScrollXCoordinate(element),
    y: getScrollYCoordinate(element)
  };
}
var Direction;
(function(Direction2) {
  Direction2[Direction2["Forward"] = 1] = "Forward";
  Direction2[Direction2["Backward"] = -1] = "Backward";
})(Direction || (Direction = {}));
function isDocumentScrollingElement(element) {
  if (!canUseDOM || !element) {
    return false;
  }
  return element === document.scrollingElement;
}
function getScrollPosition(scrollingContainer) {
  const minScroll = {
    x: 0,
    y: 0
  };
  const dimensions = isDocumentScrollingElement(scrollingContainer) ? {
    height: window.innerHeight,
    width: window.innerWidth
  } : {
    height: scrollingContainer.clientHeight,
    width: scrollingContainer.clientWidth
  };
  const maxScroll = {
    x: scrollingContainer.scrollWidth - dimensions.width,
    y: scrollingContainer.scrollHeight - dimensions.height
  };
  const isTop = scrollingContainer.scrollTop <= minScroll.y;
  const isLeft = scrollingContainer.scrollLeft <= minScroll.x;
  const isBottom = scrollingContainer.scrollTop >= maxScroll.y;
  const isRight = scrollingContainer.scrollLeft >= maxScroll.x;
  return {
    isTop,
    isLeft,
    isBottom,
    isRight,
    maxScroll,
    minScroll
  };
}
const defaultThreshold = {
  x: 0.2,
  y: 0.2
};
function getScrollDirectionAndSpeed(scrollContainer, scrollContainerRect, _ref, acceleration, thresholdPercentage) {
  let {
    top,
    left,
    right,
    bottom
  } = _ref;
  if (acceleration === void 0) {
    acceleration = 10;
  }
  if (thresholdPercentage === void 0) {
    thresholdPercentage = defaultThreshold;
  }
  const {
    isTop,
    isBottom,
    isLeft,
    isRight
  } = getScrollPosition(scrollContainer);
  const direction = {
    x: 0,
    y: 0
  };
  const speed = {
    x: 0,
    y: 0
  };
  const threshold = {
    height: scrollContainerRect.height * thresholdPercentage.y,
    width: scrollContainerRect.width * thresholdPercentage.x
  };
  if (!isTop && top <= scrollContainerRect.top + threshold.height) {
    direction.y = Direction.Backward;
    speed.y = acceleration * Math.abs((scrollContainerRect.top + threshold.height - top) / threshold.height);
  } else if (!isBottom && bottom >= scrollContainerRect.bottom - threshold.height) {
    direction.y = Direction.Forward;
    speed.y = acceleration * Math.abs((scrollContainerRect.bottom - threshold.height - bottom) / threshold.height);
  }
  if (!isRight && right >= scrollContainerRect.right - threshold.width) {
    direction.x = Direction.Forward;
    speed.x = acceleration * Math.abs((scrollContainerRect.right - threshold.width - right) / threshold.width);
  } else if (!isLeft && left <= scrollContainerRect.left + threshold.width) {
    direction.x = Direction.Backward;
    speed.x = acceleration * Math.abs((scrollContainerRect.left + threshold.width - left) / threshold.width);
  }
  return {
    direction,
    speed
  };
}
function getScrollElementRect(element) {
  if (element === document.scrollingElement) {
    const {
      innerWidth,
      innerHeight
    } = window;
    return {
      top: 0,
      left: 0,
      right: innerWidth,
      bottom: innerHeight,
      width: innerWidth,
      height: innerHeight
    };
  }
  const {
    top,
    left,
    right,
    bottom
  } = element.getBoundingClientRect();
  return {
    top,
    left,
    right,
    bottom,
    width: element.clientWidth,
    height: element.clientHeight
  };
}
function getScrollOffsets(scrollableAncestors) {
  return scrollableAncestors.reduce((acc, node) => {
    return add(acc, getScrollCoordinates(node));
  }, defaultCoordinates);
}
function getScrollXOffset(scrollableAncestors) {
  return scrollableAncestors.reduce((acc, node) => {
    return acc + getScrollXCoordinate(node);
  }, 0);
}
function getScrollYOffset(scrollableAncestors) {
  return scrollableAncestors.reduce((acc, node) => {
    return acc + getScrollYCoordinate(node);
  }, 0);
}
function scrollIntoViewIfNeeded(element, measure) {
  if (measure === void 0) {
    measure = getClientRect;
  }
  if (!element) {
    return;
  }
  const {
    top,
    left,
    bottom,
    right
  } = measure(element);
  const firstScrollableAncestor = getFirstScrollableAncestor(element);
  if (!firstScrollableAncestor) {
    return;
  }
  if (bottom <= 0 || right <= 0 || top >= window.innerHeight || left >= window.innerWidth) {
    element.scrollIntoView({
      block: "center",
      inline: "center"
    });
  }
}
const properties = [["x", ["left", "right"], getScrollXOffset], ["y", ["top", "bottom"], getScrollYOffset]];
class Rect {
  constructor(rect, element) {
    this.rect = void 0;
    this.width = void 0;
    this.height = void 0;
    this.top = void 0;
    this.bottom = void 0;
    this.right = void 0;
    this.left = void 0;
    const scrollableAncestors = getScrollableAncestors(element);
    const scrollOffsets = getScrollOffsets(scrollableAncestors);
    this.rect = {
      ...rect
    };
    this.width = rect.width;
    this.height = rect.height;
    for (const [axis, keys, getScrollOffset] of properties) {
      for (const key of keys) {
        Object.defineProperty(this, key, {
          get: () => {
            const currentOffsets = getScrollOffset(scrollableAncestors);
            const scrollOffsetsDeltla = scrollOffsets[axis] - currentOffsets;
            return this.rect[key] + scrollOffsetsDeltla;
          },
          enumerable: true
        });
      }
    }
    Object.defineProperty(this, "rect", {
      enumerable: false
    });
  }
}
class Listeners {
  constructor(target) {
    this.target = void 0;
    this.listeners = [];
    this.removeAll = () => {
      this.listeners.forEach((listener) => {
        var _this$target;
        return (_this$target = this.target) == null ? void 0 : _this$target.removeEventListener(...listener);
      });
    };
    this.target = target;
  }
  add(eventName, handler, options) {
    var _this$target2;
    (_this$target2 = this.target) == null ? void 0 : _this$target2.addEventListener(eventName, handler, options);
    this.listeners.push([eventName, handler, options]);
  }
}
function getEventListenerTarget(target) {
  const {
    EventTarget
  } = getWindow(target);
  return target instanceof EventTarget ? target : getOwnerDocument(target);
}
function hasExceededDistance(delta, measurement) {
  const dx = Math.abs(delta.x);
  const dy = Math.abs(delta.y);
  if (typeof measurement === "number") {
    return Math.sqrt(dx ** 2 + dy ** 2) > measurement;
  }
  if ("x" in measurement && "y" in measurement) {
    return dx > measurement.x && dy > measurement.y;
  }
  if ("x" in measurement) {
    return dx > measurement.x;
  }
  if ("y" in measurement) {
    return dy > measurement.y;
  }
  return false;
}
var EventName;
(function(EventName2) {
  EventName2["Click"] = "click";
  EventName2["DragStart"] = "dragstart";
  EventName2["Keydown"] = "keydown";
  EventName2["ContextMenu"] = "contextmenu";
  EventName2["Resize"] = "resize";
  EventName2["SelectionChange"] = "selectionchange";
  EventName2["VisibilityChange"] = "visibilitychange";
})(EventName || (EventName = {}));
function preventDefault(event) {
  event.preventDefault();
}
function stopPropagation(event) {
  event.stopPropagation();
}
var KeyboardCode;
(function(KeyboardCode2) {
  KeyboardCode2["Space"] = "Space";
  KeyboardCode2["Down"] = "ArrowDown";
  KeyboardCode2["Right"] = "ArrowRight";
  KeyboardCode2["Left"] = "ArrowLeft";
  KeyboardCode2["Up"] = "ArrowUp";
  KeyboardCode2["Esc"] = "Escape";
  KeyboardCode2["Enter"] = "Enter";
  KeyboardCode2["Tab"] = "Tab";
})(KeyboardCode || (KeyboardCode = {}));
const defaultKeyboardCodes = {
  start: [KeyboardCode.Space, KeyboardCode.Enter],
  cancel: [KeyboardCode.Esc],
  end: [KeyboardCode.Space, KeyboardCode.Enter, KeyboardCode.Tab]
};
const defaultKeyboardCoordinateGetter = (event, _ref) => {
  let {
    currentCoordinates
  } = _ref;
  switch (event.code) {
    case KeyboardCode.Right:
      return {
        ...currentCoordinates,
        x: currentCoordinates.x + 25
      };
    case KeyboardCode.Left:
      return {
        ...currentCoordinates,
        x: currentCoordinates.x - 25
      };
    case KeyboardCode.Down:
      return {
        ...currentCoordinates,
        y: currentCoordinates.y + 25
      };
    case KeyboardCode.Up:
      return {
        ...currentCoordinates,
        y: currentCoordinates.y - 25
      };
  }
  return void 0;
};
class KeyboardSensor {
  constructor(props) {
    this.props = void 0;
    this.autoScrollEnabled = false;
    this.referenceCoordinates = void 0;
    this.listeners = void 0;
    this.windowListeners = void 0;
    this.props = props;
    const {
      event: {
        target
      }
    } = props;
    this.props = props;
    this.listeners = new Listeners(getOwnerDocument(target));
    this.windowListeners = new Listeners(getWindow(target));
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleCancel = this.handleCancel.bind(this);
    this.attach();
  }
  attach() {
    this.handleStart();
    this.windowListeners.add(EventName.Resize, this.handleCancel);
    this.windowListeners.add(EventName.VisibilityChange, this.handleCancel);
    setTimeout(() => this.listeners.add(EventName.Keydown, this.handleKeyDown));
  }
  handleStart() {
    const {
      activeNode,
      onStart
    } = this.props;
    const node = activeNode.node.current;
    if (node) {
      scrollIntoViewIfNeeded(node);
    }
    onStart(defaultCoordinates);
  }
  handleKeyDown(event) {
    if (isKeyboardEvent(event)) {
      const {
        active,
        context,
        options
      } = this.props;
      const {
        keyboardCodes = defaultKeyboardCodes,
        coordinateGetter = defaultKeyboardCoordinateGetter,
        scrollBehavior = "smooth"
      } = options;
      const {
        code
      } = event;
      if (keyboardCodes.end.includes(code)) {
        this.handleEnd(event);
        return;
      }
      if (keyboardCodes.cancel.includes(code)) {
        this.handleCancel(event);
        return;
      }
      const {
        collisionRect
      } = context.current;
      const currentCoordinates = collisionRect ? {
        x: collisionRect.left,
        y: collisionRect.top
      } : defaultCoordinates;
      if (!this.referenceCoordinates) {
        this.referenceCoordinates = currentCoordinates;
      }
      const newCoordinates = coordinateGetter(event, {
        active,
        context: context.current,
        currentCoordinates
      });
      if (newCoordinates) {
        const coordinatesDelta = subtract(newCoordinates, currentCoordinates);
        const scrollDelta = {
          x: 0,
          y: 0
        };
        const {
          scrollableAncestors
        } = context.current;
        for (const scrollContainer of scrollableAncestors) {
          const direction = event.code;
          const {
            isTop,
            isRight,
            isLeft,
            isBottom,
            maxScroll,
            minScroll
          } = getScrollPosition(scrollContainer);
          const scrollElementRect = getScrollElementRect(scrollContainer);
          const clampedCoordinates = {
            x: Math.min(direction === KeyboardCode.Right ? scrollElementRect.right - scrollElementRect.width / 2 : scrollElementRect.right, Math.max(direction === KeyboardCode.Right ? scrollElementRect.left : scrollElementRect.left + scrollElementRect.width / 2, newCoordinates.x)),
            y: Math.min(direction === KeyboardCode.Down ? scrollElementRect.bottom - scrollElementRect.height / 2 : scrollElementRect.bottom, Math.max(direction === KeyboardCode.Down ? scrollElementRect.top : scrollElementRect.top + scrollElementRect.height / 2, newCoordinates.y))
          };
          const canScrollX = direction === KeyboardCode.Right && !isRight || direction === KeyboardCode.Left && !isLeft;
          const canScrollY = direction === KeyboardCode.Down && !isBottom || direction === KeyboardCode.Up && !isTop;
          if (canScrollX && clampedCoordinates.x !== newCoordinates.x) {
            const newScrollCoordinates = scrollContainer.scrollLeft + coordinatesDelta.x;
            const canScrollToNewCoordinates = direction === KeyboardCode.Right && newScrollCoordinates <= maxScroll.x || direction === KeyboardCode.Left && newScrollCoordinates >= minScroll.x;
            if (canScrollToNewCoordinates && !coordinatesDelta.y) {
              scrollContainer.scrollTo({
                left: newScrollCoordinates,
                behavior: scrollBehavior
              });
              return;
            }
            if (canScrollToNewCoordinates) {
              scrollDelta.x = scrollContainer.scrollLeft - newScrollCoordinates;
            } else {
              scrollDelta.x = direction === KeyboardCode.Right ? scrollContainer.scrollLeft - maxScroll.x : scrollContainer.scrollLeft - minScroll.x;
            }
            if (scrollDelta.x) {
              scrollContainer.scrollBy({
                left: -scrollDelta.x,
                behavior: scrollBehavior
              });
            }
            break;
          } else if (canScrollY && clampedCoordinates.y !== newCoordinates.y) {
            const newScrollCoordinates = scrollContainer.scrollTop + coordinatesDelta.y;
            const canScrollToNewCoordinates = direction === KeyboardCode.Down && newScrollCoordinates <= maxScroll.y || direction === KeyboardCode.Up && newScrollCoordinates >= minScroll.y;
            if (canScrollToNewCoordinates && !coordinatesDelta.x) {
              scrollContainer.scrollTo({
                top: newScrollCoordinates,
                behavior: scrollBehavior
              });
              return;
            }
            if (canScrollToNewCoordinates) {
              scrollDelta.y = scrollContainer.scrollTop - newScrollCoordinates;
            } else {
              scrollDelta.y = direction === KeyboardCode.Down ? scrollContainer.scrollTop - maxScroll.y : scrollContainer.scrollTop - minScroll.y;
            }
            if (scrollDelta.y) {
              scrollContainer.scrollBy({
                top: -scrollDelta.y,
                behavior: scrollBehavior
              });
            }
            break;
          }
        }
        this.handleMove(event, add(subtract(newCoordinates, this.referenceCoordinates), scrollDelta));
      }
    }
  }
  handleMove(event, coordinates) {
    const {
      onMove
    } = this.props;
    event.preventDefault();
    onMove(coordinates);
  }
  handleEnd(event) {
    const {
      onEnd
    } = this.props;
    event.preventDefault();
    this.detach();
    onEnd();
  }
  handleCancel(event) {
    const {
      onCancel
    } = this.props;
    event.preventDefault();
    this.detach();
    onCancel();
  }
  detach() {
    this.listeners.removeAll();
    this.windowListeners.removeAll();
  }
}
KeyboardSensor.activators = [{
  eventName: "onKeyDown",
  handler: (event, _ref, _ref2) => {
    let {
      keyboardCodes = defaultKeyboardCodes,
      onActivation
    } = _ref;
    let {
      active
    } = _ref2;
    const {
      code
    } = event.nativeEvent;
    if (keyboardCodes.start.includes(code)) {
      const activator = active.activatorNode.current;
      if (activator && event.target !== activator) {
        return false;
      }
      event.preventDefault();
      onActivation == null ? void 0 : onActivation({
        event: event.nativeEvent
      });
      return true;
    }
    return false;
  }
}];
function isDistanceConstraint(constraint) {
  return Boolean(constraint && "distance" in constraint);
}
function isDelayConstraint(constraint) {
  return Boolean(constraint && "delay" in constraint);
}
class AbstractPointerSensor {
  constructor(props, events2, listenerTarget) {
    var _getEventCoordinates;
    if (listenerTarget === void 0) {
      listenerTarget = getEventListenerTarget(props.event.target);
    }
    this.props = void 0;
    this.events = void 0;
    this.autoScrollEnabled = true;
    this.document = void 0;
    this.activated = false;
    this.initialCoordinates = void 0;
    this.timeoutId = null;
    this.listeners = void 0;
    this.documentListeners = void 0;
    this.windowListeners = void 0;
    this.props = props;
    this.events = events2;
    const {
      event
    } = props;
    const {
      target
    } = event;
    this.props = props;
    this.events = events2;
    this.document = getOwnerDocument(target);
    this.documentListeners = new Listeners(this.document);
    this.listeners = new Listeners(listenerTarget);
    this.windowListeners = new Listeners(getWindow(target));
    this.initialCoordinates = (_getEventCoordinates = getEventCoordinates(event)) != null ? _getEventCoordinates : defaultCoordinates;
    this.handleStart = this.handleStart.bind(this);
    this.handleMove = this.handleMove.bind(this);
    this.handleEnd = this.handleEnd.bind(this);
    this.handleCancel = this.handleCancel.bind(this);
    this.handleKeydown = this.handleKeydown.bind(this);
    this.removeTextSelection = this.removeTextSelection.bind(this);
    this.attach();
  }
  attach() {
    const {
      events: events2,
      props: {
        options: {
          activationConstraint,
          bypassActivationConstraint
        }
      }
    } = this;
    this.listeners.add(events2.move.name, this.handleMove, {
      passive: false
    });
    this.listeners.add(events2.end.name, this.handleEnd);
    if (events2.cancel) {
      this.listeners.add(events2.cancel.name, this.handleCancel);
    }
    this.windowListeners.add(EventName.Resize, this.handleCancel);
    this.windowListeners.add(EventName.DragStart, preventDefault);
    this.windowListeners.add(EventName.VisibilityChange, this.handleCancel);
    this.windowListeners.add(EventName.ContextMenu, preventDefault);
    this.documentListeners.add(EventName.Keydown, this.handleKeydown);
    if (activationConstraint) {
      if (bypassActivationConstraint != null && bypassActivationConstraint({
        event: this.props.event,
        activeNode: this.props.activeNode,
        options: this.props.options
      })) {
        return this.handleStart();
      }
      if (isDelayConstraint(activationConstraint)) {
        this.timeoutId = setTimeout(this.handleStart, activationConstraint.delay);
        this.handlePending(activationConstraint);
        return;
      }
      if (isDistanceConstraint(activationConstraint)) {
        this.handlePending(activationConstraint);
        return;
      }
    }
    this.handleStart();
  }
  detach() {
    this.listeners.removeAll();
    this.windowListeners.removeAll();
    setTimeout(this.documentListeners.removeAll, 50);
    if (this.timeoutId !== null) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }
  handlePending(constraint, offset) {
    const {
      active,
      onPending
    } = this.props;
    onPending(active, constraint, this.initialCoordinates, offset);
  }
  handleStart() {
    const {
      initialCoordinates
    } = this;
    const {
      onStart
    } = this.props;
    if (initialCoordinates) {
      this.activated = true;
      this.documentListeners.add(EventName.Click, stopPropagation, {
        capture: true
      });
      this.removeTextSelection();
      this.documentListeners.add(EventName.SelectionChange, this.removeTextSelection);
      onStart(initialCoordinates);
    }
  }
  handleMove(event) {
    var _getEventCoordinates2;
    const {
      activated,
      initialCoordinates,
      props
    } = this;
    const {
      onMove,
      options: {
        activationConstraint
      }
    } = props;
    if (!initialCoordinates) {
      return;
    }
    const coordinates = (_getEventCoordinates2 = getEventCoordinates(event)) != null ? _getEventCoordinates2 : defaultCoordinates;
    const delta = subtract(initialCoordinates, coordinates);
    if (!activated && activationConstraint) {
      if (isDistanceConstraint(activationConstraint)) {
        if (activationConstraint.tolerance != null && hasExceededDistance(delta, activationConstraint.tolerance)) {
          return this.handleCancel();
        }
        if (hasExceededDistance(delta, activationConstraint.distance)) {
          return this.handleStart();
        }
      }
      if (isDelayConstraint(activationConstraint)) {
        if (hasExceededDistance(delta, activationConstraint.tolerance)) {
          return this.handleCancel();
        }
      }
      this.handlePending(activationConstraint, delta);
      return;
    }
    if (event.cancelable) {
      event.preventDefault();
    }
    onMove(coordinates);
  }
  handleEnd() {
    const {
      onAbort,
      onEnd
    } = this.props;
    this.detach();
    if (!this.activated) {
      onAbort(this.props.active);
    }
    onEnd();
  }
  handleCancel() {
    const {
      onAbort,
      onCancel
    } = this.props;
    this.detach();
    if (!this.activated) {
      onAbort(this.props.active);
    }
    onCancel();
  }
  handleKeydown(event) {
    if (event.code === KeyboardCode.Esc) {
      this.handleCancel();
    }
  }
  removeTextSelection() {
    var _this$document$getSel;
    (_this$document$getSel = this.document.getSelection()) == null ? void 0 : _this$document$getSel.removeAllRanges();
  }
}
const events = {
  cancel: {
    name: "pointercancel"
  },
  move: {
    name: "pointermove"
  },
  end: {
    name: "pointerup"
  }
};
class PointerSensor extends AbstractPointerSensor {
  constructor(props) {
    const {
      event
    } = props;
    const listenerTarget = getOwnerDocument(event.target);
    super(props, events, listenerTarget);
  }
}
PointerSensor.activators = [{
  eventName: "onPointerDown",
  handler: (_ref, _ref2) => {
    let {
      nativeEvent: event
    } = _ref;
    let {
      onActivation
    } = _ref2;
    if (!event.isPrimary || event.button !== 0) {
      return false;
    }
    onActivation == null ? void 0 : onActivation({
      event
    });
    return true;
  }
}];
const events$1 = {
  move: {
    name: "mousemove"
  },
  end: {
    name: "mouseup"
  }
};
var MouseButton;
(function(MouseButton2) {
  MouseButton2[MouseButton2["RightClick"] = 2] = "RightClick";
})(MouseButton || (MouseButton = {}));
class MouseSensor extends AbstractPointerSensor {
  constructor(props) {
    super(props, events$1, getOwnerDocument(props.event.target));
  }
}
MouseSensor.activators = [{
  eventName: "onMouseDown",
  handler: (_ref, _ref2) => {
    let {
      nativeEvent: event
    } = _ref;
    let {
      onActivation
    } = _ref2;
    if (event.button === MouseButton.RightClick) {
      return false;
    }
    onActivation == null ? void 0 : onActivation({
      event
    });
    return true;
  }
}];
const events$2 = {
  cancel: {
    name: "touchcancel"
  },
  move: {
    name: "touchmove"
  },
  end: {
    name: "touchend"
  }
};
class TouchSensor extends AbstractPointerSensor {
  constructor(props) {
    super(props, events$2);
  }
  static setup() {
    window.addEventListener(events$2.move.name, noop2, {
      capture: false,
      passive: false
    });
    return function teardown() {
      window.removeEventListener(events$2.move.name, noop2);
    };
    function noop2() {
    }
  }
}
TouchSensor.activators = [{
  eventName: "onTouchStart",
  handler: (_ref, _ref2) => {
    let {
      nativeEvent: event
    } = _ref;
    let {
      onActivation
    } = _ref2;
    const {
      touches
    } = event;
    if (touches.length > 1) {
      return false;
    }
    onActivation == null ? void 0 : onActivation({
      event
    });
    return true;
  }
}];
var AutoScrollActivator;
(function(AutoScrollActivator2) {
  AutoScrollActivator2[AutoScrollActivator2["Pointer"] = 0] = "Pointer";
  AutoScrollActivator2[AutoScrollActivator2["DraggableRect"] = 1] = "DraggableRect";
})(AutoScrollActivator || (AutoScrollActivator = {}));
var TraversalOrder;
(function(TraversalOrder2) {
  TraversalOrder2[TraversalOrder2["TreeOrder"] = 0] = "TreeOrder";
  TraversalOrder2[TraversalOrder2["ReversedTreeOrder"] = 1] = "ReversedTreeOrder";
})(TraversalOrder || (TraversalOrder = {}));
function useAutoScroller(_ref) {
  let {
    acceleration,
    activator = AutoScrollActivator.Pointer,
    canScroll,
    draggingRect,
    enabled,
    interval = 5,
    order = TraversalOrder.TreeOrder,
    pointerCoordinates,
    scrollableAncestors,
    scrollableAncestorRects,
    delta,
    threshold
  } = _ref;
  const scrollIntent = useScrollIntent({
    delta,
    disabled: !enabled
  });
  const [setAutoScrollInterval, clearAutoScrollInterval] = useInterval();
  const scrollSpeed = reactExports.useRef({
    x: 0,
    y: 0
  });
  const scrollDirection = reactExports.useRef({
    x: 0,
    y: 0
  });
  const rect = reactExports.useMemo(() => {
    switch (activator) {
      case AutoScrollActivator.Pointer:
        return pointerCoordinates ? {
          top: pointerCoordinates.y,
          bottom: pointerCoordinates.y,
          left: pointerCoordinates.x,
          right: pointerCoordinates.x
        } : null;
      case AutoScrollActivator.DraggableRect:
        return draggingRect;
    }
  }, [activator, draggingRect, pointerCoordinates]);
  const scrollContainerRef = reactExports.useRef(null);
  const autoScroll = reactExports.useCallback(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) {
      return;
    }
    const scrollLeft = scrollSpeed.current.x * scrollDirection.current.x;
    const scrollTop = scrollSpeed.current.y * scrollDirection.current.y;
    scrollContainer.scrollBy(scrollLeft, scrollTop);
  }, []);
  const sortedScrollableAncestors = reactExports.useMemo(() => order === TraversalOrder.TreeOrder ? [...scrollableAncestors].reverse() : scrollableAncestors, [order, scrollableAncestors]);
  reactExports.useEffect(
    () => {
      if (!enabled || !scrollableAncestors.length || !rect) {
        clearAutoScrollInterval();
        return;
      }
      for (const scrollContainer of sortedScrollableAncestors) {
        if ((canScroll == null ? void 0 : canScroll(scrollContainer)) === false) {
          continue;
        }
        const index = scrollableAncestors.indexOf(scrollContainer);
        const scrollContainerRect = scrollableAncestorRects[index];
        if (!scrollContainerRect) {
          continue;
        }
        const {
          direction,
          speed
        } = getScrollDirectionAndSpeed(scrollContainer, scrollContainerRect, rect, acceleration, threshold);
        for (const axis of ["x", "y"]) {
          if (!scrollIntent[axis][direction[axis]]) {
            speed[axis] = 0;
            direction[axis] = 0;
          }
        }
        if (speed.x > 0 || speed.y > 0) {
          clearAutoScrollInterval();
          scrollContainerRef.current = scrollContainer;
          setAutoScrollInterval(autoScroll, interval);
          scrollSpeed.current = speed;
          scrollDirection.current = direction;
          return;
        }
      }
      scrollSpeed.current = {
        x: 0,
        y: 0
      };
      scrollDirection.current = {
        x: 0,
        y: 0
      };
      clearAutoScrollInterval();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      acceleration,
      autoScroll,
      canScroll,
      clearAutoScrollInterval,
      enabled,
      interval,
      // eslint-disable-next-line react-hooks/exhaustive-deps
      JSON.stringify(rect),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      JSON.stringify(scrollIntent),
      setAutoScrollInterval,
      scrollableAncestors,
      sortedScrollableAncestors,
      scrollableAncestorRects,
      // eslint-disable-next-line react-hooks/exhaustive-deps
      JSON.stringify(threshold)
    ]
  );
}
const defaultScrollIntent = {
  x: {
    [Direction.Backward]: false,
    [Direction.Forward]: false
  },
  y: {
    [Direction.Backward]: false,
    [Direction.Forward]: false
  }
};
function useScrollIntent(_ref2) {
  let {
    delta,
    disabled
  } = _ref2;
  const previousDelta = usePrevious(delta);
  return useLazyMemo((previousIntent) => {
    if (disabled || !previousDelta || !previousIntent) {
      return defaultScrollIntent;
    }
    const direction = {
      x: Math.sign(delta.x - previousDelta.x),
      y: Math.sign(delta.y - previousDelta.y)
    };
    return {
      x: {
        [Direction.Backward]: previousIntent.x[Direction.Backward] || direction.x === -1,
        [Direction.Forward]: previousIntent.x[Direction.Forward] || direction.x === 1
      },
      y: {
        [Direction.Backward]: previousIntent.y[Direction.Backward] || direction.y === -1,
        [Direction.Forward]: previousIntent.y[Direction.Forward] || direction.y === 1
      }
    };
  }, [disabled, delta, previousDelta]);
}
function useCachedNode(draggableNodes, id) {
  const draggableNode = id != null ? draggableNodes.get(id) : void 0;
  const node = draggableNode ? draggableNode.node.current : null;
  return useLazyMemo((cachedNode) => {
    var _ref;
    if (id == null) {
      return null;
    }
    return (_ref = node != null ? node : cachedNode) != null ? _ref : null;
  }, [node, id]);
}
function useCombineActivators(sensors, getSyntheticHandler) {
  return reactExports.useMemo(() => sensors.reduce((accumulator, sensor) => {
    const {
      sensor: Sensor
    } = sensor;
    const sensorActivators = Sensor.activators.map((activator) => ({
      eventName: activator.eventName,
      handler: getSyntheticHandler(activator.handler, sensor)
    }));
    return [...accumulator, ...sensorActivators];
  }, []), [sensors, getSyntheticHandler]);
}
var MeasuringStrategy;
(function(MeasuringStrategy2) {
  MeasuringStrategy2[MeasuringStrategy2["Always"] = 0] = "Always";
  MeasuringStrategy2[MeasuringStrategy2["BeforeDragging"] = 1] = "BeforeDragging";
  MeasuringStrategy2[MeasuringStrategy2["WhileDragging"] = 2] = "WhileDragging";
})(MeasuringStrategy || (MeasuringStrategy = {}));
var MeasuringFrequency;
(function(MeasuringFrequency2) {
  MeasuringFrequency2["Optimized"] = "optimized";
})(MeasuringFrequency || (MeasuringFrequency = {}));
const defaultValue = /* @__PURE__ */ new Map();
function useDroppableMeasuring(containers, _ref) {
  let {
    dragging,
    dependencies,
    config
  } = _ref;
  const [queue, setQueue] = reactExports.useState(null);
  const {
    frequency,
    measure,
    strategy
  } = config;
  const containersRef = reactExports.useRef(containers);
  const disabled = isDisabled();
  const disabledRef = useLatestValue(disabled);
  const measureDroppableContainers = reactExports.useCallback(function(ids2) {
    if (ids2 === void 0) {
      ids2 = [];
    }
    if (disabledRef.current) {
      return;
    }
    setQueue((value) => {
      if (value === null) {
        return ids2;
      }
      return value.concat(ids2.filter((id) => !value.includes(id)));
    });
  }, [disabledRef]);
  const timeoutId = reactExports.useRef(null);
  const droppableRects = useLazyMemo((previousValue) => {
    if (disabled && !dragging) {
      return defaultValue;
    }
    if (!previousValue || previousValue === defaultValue || containersRef.current !== containers || queue != null) {
      const map = /* @__PURE__ */ new Map();
      for (let container of containers) {
        if (!container) {
          continue;
        }
        if (queue && queue.length > 0 && !queue.includes(container.id) && container.rect.current) {
          map.set(container.id, container.rect.current);
          continue;
        }
        const node = container.node.current;
        const rect = node ? new Rect(measure(node), node) : null;
        container.rect.current = rect;
        if (rect) {
          map.set(container.id, rect);
        }
      }
      return map;
    }
    return previousValue;
  }, [containers, queue, dragging, disabled, measure]);
  reactExports.useEffect(() => {
    containersRef.current = containers;
  }, [containers]);
  reactExports.useEffect(
    () => {
      if (disabled) {
        return;
      }
      measureDroppableContainers();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dragging, disabled]
  );
  reactExports.useEffect(
    () => {
      if (queue && queue.length > 0) {
        setQueue(null);
      }
    },
    //eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(queue)]
  );
  reactExports.useEffect(
    () => {
      if (disabled || typeof frequency !== "number" || timeoutId.current !== null) {
        return;
      }
      timeoutId.current = setTimeout(() => {
        measureDroppableContainers();
        timeoutId.current = null;
      }, frequency);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [frequency, disabled, measureDroppableContainers, ...dependencies]
  );
  return {
    droppableRects,
    measureDroppableContainers,
    measuringScheduled: queue != null
  };
  function isDisabled() {
    switch (strategy) {
      case MeasuringStrategy.Always:
        return false;
      case MeasuringStrategy.BeforeDragging:
        return dragging;
      default:
        return !dragging;
    }
  }
}
function useInitialValue(value, computeFn) {
  return useLazyMemo((previousValue) => {
    if (!value) {
      return null;
    }
    if (previousValue) {
      return previousValue;
    }
    return typeof computeFn === "function" ? computeFn(value) : value;
  }, [computeFn, value]);
}
function useInitialRect(node, measure) {
  return useInitialValue(node, measure);
}
function useMutationObserver(_ref) {
  let {
    callback,
    disabled
  } = _ref;
  const handleMutations = useEvent(callback);
  const mutationObserver = reactExports.useMemo(() => {
    if (disabled || typeof window === "undefined" || typeof window.MutationObserver === "undefined") {
      return void 0;
    }
    const {
      MutationObserver
    } = window;
    return new MutationObserver(handleMutations);
  }, [handleMutations, disabled]);
  reactExports.useEffect(() => {
    return () => mutationObserver == null ? void 0 : mutationObserver.disconnect();
  }, [mutationObserver]);
  return mutationObserver;
}
function useResizeObserver(_ref) {
  let {
    callback,
    disabled
  } = _ref;
  const handleResize = useEvent(callback);
  const resizeObserver = reactExports.useMemo(
    () => {
      if (disabled || typeof window === "undefined" || typeof window.ResizeObserver === "undefined") {
        return void 0;
      }
      const {
        ResizeObserver: ResizeObserver2
      } = window;
      return new ResizeObserver2(handleResize);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [disabled]
  );
  reactExports.useEffect(() => {
    return () => resizeObserver == null ? void 0 : resizeObserver.disconnect();
  }, [resizeObserver]);
  return resizeObserver;
}
function defaultMeasure(element) {
  return new Rect(getClientRect(element), element);
}
function useRect(element, measure, fallbackRect) {
  if (measure === void 0) {
    measure = defaultMeasure;
  }
  const [rect, setRect] = reactExports.useState(null);
  function measureRect() {
    setRect((currentRect) => {
      if (!element) {
        return null;
      }
      if (element.isConnected === false) {
        var _ref;
        return (_ref = currentRect != null ? currentRect : fallbackRect) != null ? _ref : null;
      }
      const newRect = measure(element);
      if (JSON.stringify(currentRect) === JSON.stringify(newRect)) {
        return currentRect;
      }
      return newRect;
    });
  }
  const mutationObserver = useMutationObserver({
    callback(records) {
      if (!element) {
        return;
      }
      for (const record of records) {
        const {
          type,
          target
        } = record;
        if (type === "childList" && target instanceof HTMLElement && target.contains(element)) {
          measureRect();
          break;
        }
      }
    }
  });
  const resizeObserver = useResizeObserver({
    callback: measureRect
  });
  useIsomorphicLayoutEffect(() => {
    measureRect();
    if (element) {
      resizeObserver == null ? void 0 : resizeObserver.observe(element);
      mutationObserver == null ? void 0 : mutationObserver.observe(document.body, {
        childList: true,
        subtree: true
      });
    } else {
      resizeObserver == null ? void 0 : resizeObserver.disconnect();
      mutationObserver == null ? void 0 : mutationObserver.disconnect();
    }
  }, [element]);
  return rect;
}
function useRectDelta(rect) {
  const initialRect = useInitialValue(rect);
  return getRectDelta(rect, initialRect);
}
const defaultValue$1 = [];
function useScrollableAncestors(node) {
  const previousNode = reactExports.useRef(node);
  const ancestors = useLazyMemo((previousValue) => {
    if (!node) {
      return defaultValue$1;
    }
    if (previousValue && previousValue !== defaultValue$1 && node && previousNode.current && node.parentNode === previousNode.current.parentNode) {
      return previousValue;
    }
    return getScrollableAncestors(node);
  }, [node]);
  reactExports.useEffect(() => {
    previousNode.current = node;
  }, [node]);
  return ancestors;
}
function useScrollOffsets(elements) {
  const [scrollCoordinates, setScrollCoordinates] = reactExports.useState(null);
  const prevElements = reactExports.useRef(elements);
  const handleScroll = reactExports.useCallback((event) => {
    const scrollingElement = getScrollableElement(event.target);
    if (!scrollingElement) {
      return;
    }
    setScrollCoordinates((scrollCoordinates2) => {
      if (!scrollCoordinates2) {
        return null;
      }
      scrollCoordinates2.set(scrollingElement, getScrollCoordinates(scrollingElement));
      return new Map(scrollCoordinates2);
    });
  }, []);
  reactExports.useEffect(() => {
    const previousElements = prevElements.current;
    if (elements !== previousElements) {
      cleanup(previousElements);
      const entries = elements.map((element) => {
        const scrollableElement = getScrollableElement(element);
        if (scrollableElement) {
          scrollableElement.addEventListener("scroll", handleScroll, {
            passive: true
          });
          return [scrollableElement, getScrollCoordinates(scrollableElement)];
        }
        return null;
      }).filter((entry) => entry != null);
      setScrollCoordinates(entries.length ? new Map(entries) : null);
      prevElements.current = elements;
    }
    return () => {
      cleanup(elements);
      cleanup(previousElements);
    };
    function cleanup(elements2) {
      elements2.forEach((element) => {
        const scrollableElement = getScrollableElement(element);
        scrollableElement == null ? void 0 : scrollableElement.removeEventListener("scroll", handleScroll);
      });
    }
  }, [handleScroll, elements]);
  return reactExports.useMemo(() => {
    if (elements.length) {
      return scrollCoordinates ? Array.from(scrollCoordinates.values()).reduce((acc, coordinates) => add(acc, coordinates), defaultCoordinates) : getScrollOffsets(elements);
    }
    return defaultCoordinates;
  }, [elements, scrollCoordinates]);
}
function useScrollOffsetsDelta(scrollOffsets, dependencies) {
  if (dependencies === void 0) {
    dependencies = [];
  }
  const initialScrollOffsets = reactExports.useRef(null);
  reactExports.useEffect(
    () => {
      initialScrollOffsets.current = null;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    dependencies
  );
  reactExports.useEffect(() => {
    const hasScrollOffsets = scrollOffsets !== defaultCoordinates;
    if (hasScrollOffsets && !initialScrollOffsets.current) {
      initialScrollOffsets.current = scrollOffsets;
    }
    if (!hasScrollOffsets && initialScrollOffsets.current) {
      initialScrollOffsets.current = null;
    }
  }, [scrollOffsets]);
  return initialScrollOffsets.current ? subtract(scrollOffsets, initialScrollOffsets.current) : defaultCoordinates;
}
function useSensorSetup(sensors) {
  reactExports.useEffect(
    () => {
      if (!canUseDOM) {
        return;
      }
      const teardownFns = sensors.map((_ref) => {
        let {
          sensor
        } = _ref;
        return sensor.setup == null ? void 0 : sensor.setup();
      });
      return () => {
        for (const teardown of teardownFns) {
          teardown == null ? void 0 : teardown();
        }
      };
    },
    // TO-DO: Sensors length could theoretically change which would not be a valid dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
    sensors.map((_ref2) => {
      let {
        sensor
      } = _ref2;
      return sensor;
    })
  );
}
function useSyntheticListeners(listeners, id) {
  return reactExports.useMemo(() => {
    return listeners.reduce((acc, _ref) => {
      let {
        eventName,
        handler
      } = _ref;
      acc[eventName] = (event) => {
        handler(event, id);
      };
      return acc;
    }, {});
  }, [listeners, id]);
}
function useWindowRect(element) {
  return reactExports.useMemo(() => element ? getWindowClientRect(element) : null, [element]);
}
const defaultValue$2 = [];
function useRects(elements, measure) {
  if (measure === void 0) {
    measure = getClientRect;
  }
  const [firstElement] = elements;
  const windowRect = useWindowRect(firstElement ? getWindow(firstElement) : null);
  const [rects, setRects] = reactExports.useState(defaultValue$2);
  function measureRects() {
    setRects(() => {
      if (!elements.length) {
        return defaultValue$2;
      }
      return elements.map((element) => isDocumentScrollingElement(element) ? windowRect : new Rect(measure(element), element));
    });
  }
  const resizeObserver = useResizeObserver({
    callback: measureRects
  });
  useIsomorphicLayoutEffect(() => {
    resizeObserver == null ? void 0 : resizeObserver.disconnect();
    measureRects();
    elements.forEach((element) => resizeObserver == null ? void 0 : resizeObserver.observe(element));
  }, [elements]);
  return rects;
}
function getMeasurableNode(node) {
  if (!node) {
    return null;
  }
  if (node.children.length > 1) {
    return node;
  }
  const firstChild = node.children[0];
  return isHTMLElement(firstChild) ? firstChild : node;
}
function useDragOverlayMeasuring(_ref) {
  let {
    measure
  } = _ref;
  const [rect, setRect] = reactExports.useState(null);
  const handleResize = reactExports.useCallback((entries) => {
    for (const {
      target
    } of entries) {
      if (isHTMLElement(target)) {
        setRect((rect2) => {
          const newRect = measure(target);
          return rect2 ? {
            ...rect2,
            width: newRect.width,
            height: newRect.height
          } : newRect;
        });
        break;
      }
    }
  }, [measure]);
  const resizeObserver = useResizeObserver({
    callback: handleResize
  });
  const handleNodeChange = reactExports.useCallback((element) => {
    const node = getMeasurableNode(element);
    resizeObserver == null ? void 0 : resizeObserver.disconnect();
    if (node) {
      resizeObserver == null ? void 0 : resizeObserver.observe(node);
    }
    setRect(node ? measure(node) : null);
  }, [measure, resizeObserver]);
  const [nodeRef, setRef] = useNodeRef(handleNodeChange);
  return reactExports.useMemo(() => ({
    nodeRef,
    rect,
    setRef
  }), [rect, nodeRef, setRef]);
}
const defaultSensors = [{
  sensor: PointerSensor,
  options: {}
}, {
  sensor: KeyboardSensor,
  options: {}
}];
const defaultData = {
  current: {}
};
const defaultMeasuringConfiguration = {
  draggable: {
    measure: getTransformAgnosticClientRect
  },
  droppable: {
    measure: getTransformAgnosticClientRect,
    strategy: MeasuringStrategy.WhileDragging,
    frequency: MeasuringFrequency.Optimized
  },
  dragOverlay: {
    measure: getClientRect
  }
};
class DroppableContainersMap extends Map {
  get(id) {
    var _super$get;
    return id != null ? (_super$get = super.get(id)) != null ? _super$get : void 0 : void 0;
  }
  toArray() {
    return Array.from(this.values());
  }
  getEnabled() {
    return this.toArray().filter((_ref) => {
      let {
        disabled
      } = _ref;
      return !disabled;
    });
  }
  getNodeFor(id) {
    var _this$get$node$curren, _this$get;
    return (_this$get$node$curren = (_this$get = this.get(id)) == null ? void 0 : _this$get.node.current) != null ? _this$get$node$curren : void 0;
  }
}
const defaultPublicContext = {
  activatorEvent: null,
  active: null,
  activeNode: null,
  activeNodeRect: null,
  collisions: null,
  containerNodeRect: null,
  draggableNodes: /* @__PURE__ */ new Map(),
  droppableRects: /* @__PURE__ */ new Map(),
  droppableContainers: /* @__PURE__ */ new DroppableContainersMap(),
  over: null,
  dragOverlay: {
    nodeRef: {
      current: null
    },
    rect: null,
    setRef: noop
  },
  scrollableAncestors: [],
  scrollableAncestorRects: [],
  measuringConfiguration: defaultMeasuringConfiguration,
  measureDroppableContainers: noop,
  windowRect: null,
  measuringScheduled: false
};
const defaultInternalContext = {
  activatorEvent: null,
  activators: [],
  active: null,
  activeNodeRect: null,
  ariaDescribedById: {
    draggable: ""
  },
  dispatch: noop,
  draggableNodes: /* @__PURE__ */ new Map(),
  over: null,
  measureDroppableContainers: noop
};
const InternalContext = /* @__PURE__ */ reactExports.createContext(defaultInternalContext);
const PublicContext = /* @__PURE__ */ reactExports.createContext(defaultPublicContext);
function getInitialState() {
  return {
    draggable: {
      active: null,
      initialCoordinates: {
        x: 0,
        y: 0
      },
      nodes: /* @__PURE__ */ new Map(),
      translate: {
        x: 0,
        y: 0
      }
    },
    droppable: {
      containers: new DroppableContainersMap()
    }
  };
}
function reducer(state, action) {
  switch (action.type) {
    case Action.DragStart:
      return {
        ...state,
        draggable: {
          ...state.draggable,
          initialCoordinates: action.initialCoordinates,
          active: action.active
        }
      };
    case Action.DragMove:
      if (state.draggable.active == null) {
        return state;
      }
      return {
        ...state,
        draggable: {
          ...state.draggable,
          translate: {
            x: action.coordinates.x - state.draggable.initialCoordinates.x,
            y: action.coordinates.y - state.draggable.initialCoordinates.y
          }
        }
      };
    case Action.DragEnd:
    case Action.DragCancel:
      return {
        ...state,
        draggable: {
          ...state.draggable,
          active: null,
          initialCoordinates: {
            x: 0,
            y: 0
          },
          translate: {
            x: 0,
            y: 0
          }
        }
      };
    case Action.RegisterDroppable: {
      const {
        element
      } = action;
      const {
        id
      } = element;
      const containers = new DroppableContainersMap(state.droppable.containers);
      containers.set(id, element);
      return {
        ...state,
        droppable: {
          ...state.droppable,
          containers
        }
      };
    }
    case Action.SetDroppableDisabled: {
      const {
        id,
        key,
        disabled
      } = action;
      const element = state.droppable.containers.get(id);
      if (!element || key !== element.key) {
        return state;
      }
      const containers = new DroppableContainersMap(state.droppable.containers);
      containers.set(id, {
        ...element,
        disabled
      });
      return {
        ...state,
        droppable: {
          ...state.droppable,
          containers
        }
      };
    }
    case Action.UnregisterDroppable: {
      const {
        id,
        key
      } = action;
      const element = state.droppable.containers.get(id);
      if (!element || key !== element.key) {
        return state;
      }
      const containers = new DroppableContainersMap(state.droppable.containers);
      containers.delete(id);
      return {
        ...state,
        droppable: {
          ...state.droppable,
          containers
        }
      };
    }
    default: {
      return state;
    }
  }
}
function RestoreFocus(_ref) {
  let {
    disabled
  } = _ref;
  const {
    active,
    activatorEvent,
    draggableNodes
  } = reactExports.useContext(InternalContext);
  const previousActivatorEvent = usePrevious(activatorEvent);
  const previousActiveId = usePrevious(active == null ? void 0 : active.id);
  reactExports.useEffect(() => {
    if (disabled) {
      return;
    }
    if (!activatorEvent && previousActivatorEvent && previousActiveId != null) {
      if (!isKeyboardEvent(previousActivatorEvent)) {
        return;
      }
      if (document.activeElement === previousActivatorEvent.target) {
        return;
      }
      const draggableNode = draggableNodes.get(previousActiveId);
      if (!draggableNode) {
        return;
      }
      const {
        activatorNode,
        node
      } = draggableNode;
      if (!activatorNode.current && !node.current) {
        return;
      }
      requestAnimationFrame(() => {
        for (const element of [activatorNode.current, node.current]) {
          if (!element) {
            continue;
          }
          const focusableNode = findFirstFocusableNode(element);
          if (focusableNode) {
            focusableNode.focus();
            break;
          }
        }
      });
    }
  }, [activatorEvent, disabled, draggableNodes, previousActiveId, previousActivatorEvent]);
  return null;
}
function applyModifiers(modifiers, _ref) {
  let {
    transform,
    ...args
  } = _ref;
  return modifiers != null && modifiers.length ? modifiers.reduce((accumulator, modifier) => {
    return modifier({
      transform: accumulator,
      ...args
    });
  }, transform) : transform;
}
function useMeasuringConfiguration(config) {
  return reactExports.useMemo(
    () => ({
      draggable: {
        ...defaultMeasuringConfiguration.draggable,
        ...config == null ? void 0 : config.draggable
      },
      droppable: {
        ...defaultMeasuringConfiguration.droppable,
        ...config == null ? void 0 : config.droppable
      },
      dragOverlay: {
        ...defaultMeasuringConfiguration.dragOverlay,
        ...config == null ? void 0 : config.dragOverlay
      }
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config == null ? void 0 : config.draggable, config == null ? void 0 : config.droppable, config == null ? void 0 : config.dragOverlay]
  );
}
function useLayoutShiftScrollCompensation(_ref) {
  let {
    activeNode,
    measure,
    initialRect,
    config = true
  } = _ref;
  const initialized = reactExports.useRef(false);
  const {
    x,
    y
  } = typeof config === "boolean" ? {
    x: config,
    y: config
  } : config;
  useIsomorphicLayoutEffect(() => {
    const disabled = !x && !y;
    if (disabled || !activeNode) {
      initialized.current = false;
      return;
    }
    if (initialized.current || !initialRect) {
      return;
    }
    const node = activeNode == null ? void 0 : activeNode.node.current;
    if (!node || node.isConnected === false) {
      return;
    }
    const rect = measure(node);
    const rectDelta = getRectDelta(rect, initialRect);
    if (!x) {
      rectDelta.x = 0;
    }
    if (!y) {
      rectDelta.y = 0;
    }
    initialized.current = true;
    if (Math.abs(rectDelta.x) > 0 || Math.abs(rectDelta.y) > 0) {
      const firstScrollableAncestor = getFirstScrollableAncestor(node);
      if (firstScrollableAncestor) {
        firstScrollableAncestor.scrollBy({
          top: rectDelta.y,
          left: rectDelta.x
        });
      }
    }
  }, [activeNode, x, y, initialRect, measure]);
}
const ActiveDraggableContext = /* @__PURE__ */ reactExports.createContext({
  ...defaultCoordinates,
  scaleX: 1,
  scaleY: 1
});
var Status;
(function(Status2) {
  Status2[Status2["Uninitialized"] = 0] = "Uninitialized";
  Status2[Status2["Initializing"] = 1] = "Initializing";
  Status2[Status2["Initialized"] = 2] = "Initialized";
})(Status || (Status = {}));
const DndContext = /* @__PURE__ */ reactExports.memo(function DndContext2(_ref) {
  var _sensorContext$curren, _dragOverlay$nodeRef$, _dragOverlay$rect, _over$rect;
  let {
    id,
    accessibility,
    autoScroll = true,
    children,
    sensors = defaultSensors,
    collisionDetection = rectIntersection,
    measuring,
    modifiers,
    ...props
  } = _ref;
  const store = reactExports.useReducer(reducer, void 0, getInitialState);
  const [state, dispatch] = store;
  const [dispatchMonitorEvent, registerMonitorListener] = useDndMonitorProvider();
  const [status, setStatus] = reactExports.useState(Status.Uninitialized);
  const isInitialized = status === Status.Initialized;
  const {
    draggable: {
      active: activeId,
      nodes: draggableNodes,
      translate
    },
    droppable: {
      containers: droppableContainers
    }
  } = state;
  const node = activeId != null ? draggableNodes.get(activeId) : null;
  const activeRects = reactExports.useRef({
    initial: null,
    translated: null
  });
  const active = reactExports.useMemo(() => {
    var _node$data;
    return activeId != null ? {
      id: activeId,
      // It's possible for the active node to unmount while dragging
      data: (_node$data = node == null ? void 0 : node.data) != null ? _node$data : defaultData,
      rect: activeRects
    } : null;
  }, [activeId, node]);
  const activeRef = reactExports.useRef(null);
  const [activeSensor, setActiveSensor] = reactExports.useState(null);
  const [activatorEvent, setActivatorEvent] = reactExports.useState(null);
  const latestProps = useLatestValue(props, Object.values(props));
  const draggableDescribedById = useUniqueId("DndDescribedBy", id);
  const enabledDroppableContainers = reactExports.useMemo(() => droppableContainers.getEnabled(), [droppableContainers]);
  const measuringConfiguration = useMeasuringConfiguration(measuring);
  const {
    droppableRects,
    measureDroppableContainers,
    measuringScheduled
  } = useDroppableMeasuring(enabledDroppableContainers, {
    dragging: isInitialized,
    dependencies: [translate.x, translate.y],
    config: measuringConfiguration.droppable
  });
  const activeNode = useCachedNode(draggableNodes, activeId);
  const activationCoordinates = reactExports.useMemo(() => activatorEvent ? getEventCoordinates(activatorEvent) : null, [activatorEvent]);
  const autoScrollOptions = getAutoScrollerOptions();
  const initialActiveNodeRect = useInitialRect(activeNode, measuringConfiguration.draggable.measure);
  useLayoutShiftScrollCompensation({
    activeNode: activeId != null ? draggableNodes.get(activeId) : null,
    config: autoScrollOptions.layoutShiftCompensation,
    initialRect: initialActiveNodeRect,
    measure: measuringConfiguration.draggable.measure
  });
  const activeNodeRect = useRect(activeNode, measuringConfiguration.draggable.measure, initialActiveNodeRect);
  const containerNodeRect = useRect(activeNode ? activeNode.parentElement : null);
  const sensorContext = reactExports.useRef({
    activatorEvent: null,
    active: null,
    activeNode,
    collisionRect: null,
    collisions: null,
    droppableRects,
    draggableNodes,
    draggingNode: null,
    draggingNodeRect: null,
    droppableContainers,
    over: null,
    scrollableAncestors: [],
    scrollAdjustedTranslate: null
  });
  const overNode = droppableContainers.getNodeFor((_sensorContext$curren = sensorContext.current.over) == null ? void 0 : _sensorContext$curren.id);
  const dragOverlay = useDragOverlayMeasuring({
    measure: measuringConfiguration.dragOverlay.measure
  });
  const draggingNode = (_dragOverlay$nodeRef$ = dragOverlay.nodeRef.current) != null ? _dragOverlay$nodeRef$ : activeNode;
  const draggingNodeRect = isInitialized ? (_dragOverlay$rect = dragOverlay.rect) != null ? _dragOverlay$rect : activeNodeRect : null;
  const usesDragOverlay = Boolean(dragOverlay.nodeRef.current && dragOverlay.rect);
  const nodeRectDelta = useRectDelta(usesDragOverlay ? null : activeNodeRect);
  const windowRect = useWindowRect(draggingNode ? getWindow(draggingNode) : null);
  const scrollableAncestors = useScrollableAncestors(isInitialized ? overNode != null ? overNode : activeNode : null);
  const scrollableAncestorRects = useRects(scrollableAncestors);
  const modifiedTranslate = applyModifiers(modifiers, {
    transform: {
      x: translate.x - nodeRectDelta.x,
      y: translate.y - nodeRectDelta.y,
      scaleX: 1,
      scaleY: 1
    },
    activatorEvent,
    active,
    activeNodeRect,
    containerNodeRect,
    draggingNodeRect,
    over: sensorContext.current.over,
    overlayNodeRect: dragOverlay.rect,
    scrollableAncestors,
    scrollableAncestorRects,
    windowRect
  });
  const pointerCoordinates = activationCoordinates ? add(activationCoordinates, translate) : null;
  const scrollOffsets = useScrollOffsets(scrollableAncestors);
  const scrollAdjustment = useScrollOffsetsDelta(scrollOffsets);
  const activeNodeScrollDelta = useScrollOffsetsDelta(scrollOffsets, [activeNodeRect]);
  const scrollAdjustedTranslate = add(modifiedTranslate, scrollAdjustment);
  const collisionRect = draggingNodeRect ? getAdjustedRect(draggingNodeRect, modifiedTranslate) : null;
  const collisions = active && collisionRect ? collisionDetection({
    active,
    collisionRect,
    droppableRects,
    droppableContainers: enabledDroppableContainers,
    pointerCoordinates
  }) : null;
  const overId = getFirstCollision(collisions, "id");
  const [over, setOver] = reactExports.useState(null);
  const appliedTranslate = usesDragOverlay ? modifiedTranslate : add(modifiedTranslate, activeNodeScrollDelta);
  const transform = adjustScale(appliedTranslate, (_over$rect = over == null ? void 0 : over.rect) != null ? _over$rect : null, activeNodeRect);
  const activeSensorRef = reactExports.useRef(null);
  const instantiateSensor = reactExports.useCallback(
    (event, _ref2) => {
      let {
        sensor: Sensor,
        options
      } = _ref2;
      if (activeRef.current == null) {
        return;
      }
      const activeNode2 = draggableNodes.get(activeRef.current);
      if (!activeNode2) {
        return;
      }
      const activatorEvent2 = event.nativeEvent;
      const sensorInstance = new Sensor({
        active: activeRef.current,
        activeNode: activeNode2,
        event: activatorEvent2,
        options,
        // Sensors need to be instantiated with refs for arguments that change over time
        // otherwise they are frozen in time with the stale arguments
        context: sensorContext,
        onAbort(id2) {
          const draggableNode = draggableNodes.get(id2);
          if (!draggableNode) {
            return;
          }
          const {
            onDragAbort
          } = latestProps.current;
          const event2 = {
            id: id2
          };
          onDragAbort == null ? void 0 : onDragAbort(event2);
          dispatchMonitorEvent({
            type: "onDragAbort",
            event: event2
          });
        },
        onPending(id2, constraint, initialCoordinates, offset) {
          const draggableNode = draggableNodes.get(id2);
          if (!draggableNode) {
            return;
          }
          const {
            onDragPending
          } = latestProps.current;
          const event2 = {
            id: id2,
            constraint,
            initialCoordinates,
            offset
          };
          onDragPending == null ? void 0 : onDragPending(event2);
          dispatchMonitorEvent({
            type: "onDragPending",
            event: event2
          });
        },
        onStart(initialCoordinates) {
          const id2 = activeRef.current;
          if (id2 == null) {
            return;
          }
          const draggableNode = draggableNodes.get(id2);
          if (!draggableNode) {
            return;
          }
          const {
            onDragStart
          } = latestProps.current;
          const event2 = {
            activatorEvent: activatorEvent2,
            active: {
              id: id2,
              data: draggableNode.data,
              rect: activeRects
            }
          };
          reactDomExports.unstable_batchedUpdates(() => {
            onDragStart == null ? void 0 : onDragStart(event2);
            setStatus(Status.Initializing);
            dispatch({
              type: Action.DragStart,
              initialCoordinates,
              active: id2
            });
            dispatchMonitorEvent({
              type: "onDragStart",
              event: event2
            });
            setActiveSensor(activeSensorRef.current);
            setActivatorEvent(activatorEvent2);
          });
        },
        onMove(coordinates) {
          dispatch({
            type: Action.DragMove,
            coordinates
          });
        },
        onEnd: createHandler(Action.DragEnd),
        onCancel: createHandler(Action.DragCancel)
      });
      activeSensorRef.current = sensorInstance;
      function createHandler(type) {
        return async function handler() {
          const {
            active: active2,
            collisions: collisions2,
            over: over2,
            scrollAdjustedTranslate: scrollAdjustedTranslate2
          } = sensorContext.current;
          let event2 = null;
          if (active2 && scrollAdjustedTranslate2) {
            const {
              cancelDrop
            } = latestProps.current;
            event2 = {
              activatorEvent: activatorEvent2,
              active: active2,
              collisions: collisions2,
              delta: scrollAdjustedTranslate2,
              over: over2
            };
            if (type === Action.DragEnd && typeof cancelDrop === "function") {
              const shouldCancel = await Promise.resolve(cancelDrop(event2));
              if (shouldCancel) {
                type = Action.DragCancel;
              }
            }
          }
          activeRef.current = null;
          reactDomExports.unstable_batchedUpdates(() => {
            dispatch({
              type
            });
            setStatus(Status.Uninitialized);
            setOver(null);
            setActiveSensor(null);
            setActivatorEvent(null);
            activeSensorRef.current = null;
            const eventName = type === Action.DragEnd ? "onDragEnd" : "onDragCancel";
            if (event2) {
              const handler2 = latestProps.current[eventName];
              handler2 == null ? void 0 : handler2(event2);
              dispatchMonitorEvent({
                type: eventName,
                event: event2
              });
            }
          });
        };
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [draggableNodes]
  );
  const bindActivatorToSensorInstantiator = reactExports.useCallback((handler, sensor) => {
    return (event, active2) => {
      const nativeEvent = event.nativeEvent;
      const activeDraggableNode = draggableNodes.get(active2);
      if (
        // Another sensor is already instantiating
        activeRef.current !== null || // No active draggable
        !activeDraggableNode || // Event has already been captured
        nativeEvent.dndKit || nativeEvent.defaultPrevented
      ) {
        return;
      }
      const activationContext = {
        active: activeDraggableNode
      };
      const shouldActivate = handler(event, sensor.options, activationContext);
      if (shouldActivate === true) {
        nativeEvent.dndKit = {
          capturedBy: sensor.sensor
        };
        activeRef.current = active2;
        instantiateSensor(event, sensor);
      }
    };
  }, [draggableNodes, instantiateSensor]);
  const activators = useCombineActivators(sensors, bindActivatorToSensorInstantiator);
  useSensorSetup(sensors);
  useIsomorphicLayoutEffect(() => {
    if (activeNodeRect && status === Status.Initializing) {
      setStatus(Status.Initialized);
    }
  }, [activeNodeRect, status]);
  reactExports.useEffect(
    () => {
      const {
        onDragMove
      } = latestProps.current;
      const {
        active: active2,
        activatorEvent: activatorEvent2,
        collisions: collisions2,
        over: over2
      } = sensorContext.current;
      if (!active2 || !activatorEvent2) {
        return;
      }
      const event = {
        active: active2,
        activatorEvent: activatorEvent2,
        collisions: collisions2,
        delta: {
          x: scrollAdjustedTranslate.x,
          y: scrollAdjustedTranslate.y
        },
        over: over2
      };
      reactDomExports.unstable_batchedUpdates(() => {
        onDragMove == null ? void 0 : onDragMove(event);
        dispatchMonitorEvent({
          type: "onDragMove",
          event
        });
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scrollAdjustedTranslate.x, scrollAdjustedTranslate.y]
  );
  reactExports.useEffect(
    () => {
      const {
        active: active2,
        activatorEvent: activatorEvent2,
        collisions: collisions2,
        droppableContainers: droppableContainers2,
        scrollAdjustedTranslate: scrollAdjustedTranslate2
      } = sensorContext.current;
      if (!active2 || activeRef.current == null || !activatorEvent2 || !scrollAdjustedTranslate2) {
        return;
      }
      const {
        onDragOver
      } = latestProps.current;
      const overContainer = droppableContainers2.get(overId);
      const over2 = overContainer && overContainer.rect.current ? {
        id: overContainer.id,
        rect: overContainer.rect.current,
        data: overContainer.data,
        disabled: overContainer.disabled
      } : null;
      const event = {
        active: active2,
        activatorEvent: activatorEvent2,
        collisions: collisions2,
        delta: {
          x: scrollAdjustedTranslate2.x,
          y: scrollAdjustedTranslate2.y
        },
        over: over2
      };
      reactDomExports.unstable_batchedUpdates(() => {
        setOver(over2);
        onDragOver == null ? void 0 : onDragOver(event);
        dispatchMonitorEvent({
          type: "onDragOver",
          event
        });
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [overId]
  );
  useIsomorphicLayoutEffect(() => {
    sensorContext.current = {
      activatorEvent,
      active,
      activeNode,
      collisionRect,
      collisions,
      droppableRects,
      draggableNodes,
      draggingNode,
      draggingNodeRect,
      droppableContainers,
      over,
      scrollableAncestors,
      scrollAdjustedTranslate
    };
    activeRects.current = {
      initial: draggingNodeRect,
      translated: collisionRect
    };
  }, [active, activeNode, collisions, collisionRect, draggableNodes, draggingNode, draggingNodeRect, droppableRects, droppableContainers, over, scrollableAncestors, scrollAdjustedTranslate]);
  useAutoScroller({
    ...autoScrollOptions,
    delta: translate,
    draggingRect: collisionRect,
    pointerCoordinates,
    scrollableAncestors,
    scrollableAncestorRects
  });
  const publicContext = reactExports.useMemo(() => {
    const context = {
      active,
      activeNode,
      activeNodeRect,
      activatorEvent,
      collisions,
      containerNodeRect,
      dragOverlay,
      draggableNodes,
      droppableContainers,
      droppableRects,
      over,
      measureDroppableContainers,
      scrollableAncestors,
      scrollableAncestorRects,
      measuringConfiguration,
      measuringScheduled,
      windowRect
    };
    return context;
  }, [active, activeNode, activeNodeRect, activatorEvent, collisions, containerNodeRect, dragOverlay, draggableNodes, droppableContainers, droppableRects, over, measureDroppableContainers, scrollableAncestors, scrollableAncestorRects, measuringConfiguration, measuringScheduled, windowRect]);
  const internalContext = reactExports.useMemo(() => {
    const context = {
      activatorEvent,
      activators,
      active,
      activeNodeRect,
      ariaDescribedById: {
        draggable: draggableDescribedById
      },
      dispatch,
      draggableNodes,
      over,
      measureDroppableContainers
    };
    return context;
  }, [activatorEvent, activators, active, activeNodeRect, dispatch, draggableDescribedById, draggableNodes, over, measureDroppableContainers]);
  return React.createElement(DndMonitorContext.Provider, {
    value: registerMonitorListener
  }, React.createElement(InternalContext.Provider, {
    value: internalContext
  }, React.createElement(PublicContext.Provider, {
    value: publicContext
  }, React.createElement(ActiveDraggableContext.Provider, {
    value: transform
  }, children)), React.createElement(RestoreFocus, {
    disabled: (accessibility == null ? void 0 : accessibility.restoreFocus) === false
  })), React.createElement(Accessibility, {
    ...accessibility,
    hiddenTextDescribedById: draggableDescribedById
  }));
  function getAutoScrollerOptions() {
    const activeSensorDisablesAutoscroll = (activeSensor == null ? void 0 : activeSensor.autoScrollEnabled) === false;
    const autoScrollGloballyDisabled = typeof autoScroll === "object" ? autoScroll.enabled === false : autoScroll === false;
    const enabled = isInitialized && !activeSensorDisablesAutoscroll && !autoScrollGloballyDisabled;
    if (typeof autoScroll === "object") {
      return {
        ...autoScroll,
        enabled
      };
    }
    return {
      enabled
    };
  }
});
const NullContext = /* @__PURE__ */ reactExports.createContext(null);
const defaultRole = "button";
const ID_PREFIX$1 = "Draggable";
function useDraggable(_ref) {
  let {
    id,
    data,
    disabled = false,
    attributes
  } = _ref;
  const key = useUniqueId(ID_PREFIX$1);
  const {
    activators,
    activatorEvent,
    active,
    activeNodeRect,
    ariaDescribedById,
    draggableNodes,
    over
  } = reactExports.useContext(InternalContext);
  const {
    role = defaultRole,
    roleDescription = "draggable",
    tabIndex = 0
  } = attributes != null ? attributes : {};
  const isDragging = (active == null ? void 0 : active.id) === id;
  const transform = reactExports.useContext(isDragging ? ActiveDraggableContext : NullContext);
  const [node, setNodeRef] = useNodeRef();
  const [activatorNode, setActivatorNodeRef] = useNodeRef();
  const listeners = useSyntheticListeners(activators, id);
  const dataRef = useLatestValue(data);
  useIsomorphicLayoutEffect(
    () => {
      draggableNodes.set(id, {
        id,
        key,
        node,
        activatorNode,
        data: dataRef
      });
      return () => {
        const node2 = draggableNodes.get(id);
        if (node2 && node2.key === key) {
          draggableNodes.delete(id);
        }
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [draggableNodes, id]
  );
  const memoizedAttributes = reactExports.useMemo(() => ({
    role,
    tabIndex,
    "aria-disabled": disabled,
    "aria-pressed": isDragging && role === defaultRole ? true : void 0,
    "aria-roledescription": roleDescription,
    "aria-describedby": ariaDescribedById.draggable
  }), [disabled, role, tabIndex, isDragging, roleDescription, ariaDescribedById.draggable]);
  return {
    active,
    activatorEvent,
    activeNodeRect,
    attributes: memoizedAttributes,
    isDragging,
    listeners: disabled ? void 0 : listeners,
    node,
    over,
    setNodeRef,
    setActivatorNodeRef,
    transform
  };
}
function useDndContext() {
  return reactExports.useContext(PublicContext);
}
const ID_PREFIX$1$1 = "Droppable";
const defaultResizeObserverConfig = {
  timeout: 25
};
function useDroppable(_ref) {
  let {
    data,
    disabled = false,
    id,
    resizeObserverConfig
  } = _ref;
  const key = useUniqueId(ID_PREFIX$1$1);
  const {
    active,
    dispatch,
    over,
    measureDroppableContainers
  } = reactExports.useContext(InternalContext);
  const previous = reactExports.useRef({
    disabled
  });
  const resizeObserverConnected = reactExports.useRef(false);
  const rect = reactExports.useRef(null);
  const callbackId = reactExports.useRef(null);
  const {
    disabled: resizeObserverDisabled,
    updateMeasurementsFor,
    timeout: resizeObserverTimeout
  } = {
    ...defaultResizeObserverConfig,
    ...resizeObserverConfig
  };
  const ids2 = useLatestValue(updateMeasurementsFor != null ? updateMeasurementsFor : id);
  const handleResize = reactExports.useCallback(
    () => {
      if (!resizeObserverConnected.current) {
        resizeObserverConnected.current = true;
        return;
      }
      if (callbackId.current != null) {
        clearTimeout(callbackId.current);
      }
      callbackId.current = setTimeout(() => {
        measureDroppableContainers(Array.isArray(ids2.current) ? ids2.current : [ids2.current]);
        callbackId.current = null;
      }, resizeObserverTimeout);
    },
    //eslint-disable-next-line react-hooks/exhaustive-deps
    [resizeObserverTimeout]
  );
  const resizeObserver = useResizeObserver({
    callback: handleResize,
    disabled: resizeObserverDisabled || !active
  });
  const handleNodeChange = reactExports.useCallback((newElement, previousElement) => {
    if (!resizeObserver) {
      return;
    }
    if (previousElement) {
      resizeObserver.unobserve(previousElement);
      resizeObserverConnected.current = false;
    }
    if (newElement) {
      resizeObserver.observe(newElement);
    }
  }, [resizeObserver]);
  const [nodeRef, setNodeRef] = useNodeRef(handleNodeChange);
  const dataRef = useLatestValue(data);
  reactExports.useEffect(() => {
    if (!resizeObserver || !nodeRef.current) {
      return;
    }
    resizeObserver.disconnect();
    resizeObserverConnected.current = false;
    resizeObserver.observe(nodeRef.current);
  }, [nodeRef, resizeObserver]);
  reactExports.useEffect(
    () => {
      dispatch({
        type: Action.RegisterDroppable,
        element: {
          id,
          key,
          disabled,
          node: nodeRef,
          rect,
          data: dataRef
        }
      });
      return () => dispatch({
        type: Action.UnregisterDroppable,
        key,
        id
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id]
  );
  reactExports.useEffect(() => {
    if (disabled !== previous.current.disabled) {
      dispatch({
        type: Action.SetDroppableDisabled,
        id,
        key,
        disabled
      });
      previous.current.disabled = disabled;
    }
  }, [id, key, disabled, dispatch]);
  return {
    active,
    rect,
    isOver: (over == null ? void 0 : over.id) === id,
    node: nodeRef,
    over,
    setNodeRef
  };
}
function arrayMove(array, from, to) {
  const newArray = array.slice();
  newArray.splice(to < 0 ? newArray.length + to : to, 0, newArray.splice(from, 1)[0]);
  return newArray;
}
function getSortedRects(items, rects) {
  return items.reduce((accumulator, id, index) => {
    const rect = rects.get(id);
    if (rect) {
      accumulator[index] = rect;
    }
    return accumulator;
  }, Array(items.length));
}
function isValidIndex(index) {
  return index !== null && index >= 0;
}
function itemsEqual(a, b) {
  if (a === b) {
    return true;
  }
  if (a.length !== b.length) {
    return false;
  }
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      return false;
    }
  }
  return true;
}
function normalizeDisabled(disabled) {
  if (typeof disabled === "boolean") {
    return {
      draggable: disabled,
      droppable: disabled
    };
  }
  return disabled;
}
const defaultScale = {
  scaleX: 1,
  scaleY: 1
};
const horizontalListSortingStrategy = (_ref) => {
  var _rects$activeIndex;
  let {
    rects,
    activeNodeRect: fallbackActiveRect,
    activeIndex,
    overIndex,
    index
  } = _ref;
  const activeNodeRect = (_rects$activeIndex = rects[activeIndex]) != null ? _rects$activeIndex : fallbackActiveRect;
  if (!activeNodeRect) {
    return null;
  }
  const itemGap = getItemGap(rects, index, activeIndex);
  if (index === activeIndex) {
    const newIndexRect = rects[overIndex];
    if (!newIndexRect) {
      return null;
    }
    return {
      x: activeIndex < overIndex ? newIndexRect.left + newIndexRect.width - (activeNodeRect.left + activeNodeRect.width) : newIndexRect.left - activeNodeRect.left,
      y: 0,
      ...defaultScale
    };
  }
  if (index > activeIndex && index <= overIndex) {
    return {
      x: -activeNodeRect.width - itemGap,
      y: 0,
      ...defaultScale
    };
  }
  if (index < activeIndex && index >= overIndex) {
    return {
      x: activeNodeRect.width + itemGap,
      y: 0,
      ...defaultScale
    };
  }
  return {
    x: 0,
    y: 0,
    ...defaultScale
  };
};
function getItemGap(rects, index, activeIndex) {
  const currentRect = rects[index];
  const previousRect = rects[index - 1];
  const nextRect = rects[index + 1];
  if (!currentRect || !previousRect && !nextRect) {
    return 0;
  }
  if (activeIndex < index) {
    return previousRect ? currentRect.left - (previousRect.left + previousRect.width) : nextRect.left - (currentRect.left + currentRect.width);
  }
  return nextRect ? nextRect.left - (currentRect.left + currentRect.width) : currentRect.left - (previousRect.left + previousRect.width);
}
const rectSortingStrategy = (_ref) => {
  let {
    rects,
    activeIndex,
    overIndex,
    index
  } = _ref;
  const newRects = arrayMove(rects, overIndex, activeIndex);
  const oldRect = rects[index];
  const newRect = newRects[index];
  if (!newRect || !oldRect) {
    return null;
  }
  return {
    x: newRect.left - oldRect.left,
    y: newRect.top - oldRect.top,
    scaleX: newRect.width / oldRect.width,
    scaleY: newRect.height / oldRect.height
  };
};
const defaultScale$1 = {
  scaleX: 1,
  scaleY: 1
};
const verticalListSortingStrategy = (_ref) => {
  var _rects$activeIndex;
  let {
    activeIndex,
    activeNodeRect: fallbackActiveRect,
    index,
    rects,
    overIndex
  } = _ref;
  const activeNodeRect = (_rects$activeIndex = rects[activeIndex]) != null ? _rects$activeIndex : fallbackActiveRect;
  if (!activeNodeRect) {
    return null;
  }
  if (index === activeIndex) {
    const overIndexRect = rects[overIndex];
    if (!overIndexRect) {
      return null;
    }
    return {
      x: 0,
      y: activeIndex < overIndex ? overIndexRect.top + overIndexRect.height - (activeNodeRect.top + activeNodeRect.height) : overIndexRect.top - activeNodeRect.top,
      ...defaultScale$1
    };
  }
  const itemGap = getItemGap$1(rects, index, activeIndex);
  if (index > activeIndex && index <= overIndex) {
    return {
      x: 0,
      y: -activeNodeRect.height - itemGap,
      ...defaultScale$1
    };
  }
  if (index < activeIndex && index >= overIndex) {
    return {
      x: 0,
      y: activeNodeRect.height + itemGap,
      ...defaultScale$1
    };
  }
  return {
    x: 0,
    y: 0,
    ...defaultScale$1
  };
};
function getItemGap$1(clientRects, index, activeIndex) {
  const currentRect = clientRects[index];
  const previousRect = clientRects[index - 1];
  const nextRect = clientRects[index + 1];
  if (!currentRect) {
    return 0;
  }
  if (activeIndex < index) {
    return previousRect ? currentRect.top - (previousRect.top + previousRect.height) : nextRect ? nextRect.top - (currentRect.top + currentRect.height) : 0;
  }
  return nextRect ? nextRect.top - (currentRect.top + currentRect.height) : previousRect ? currentRect.top - (previousRect.top + previousRect.height) : 0;
}
const ID_PREFIX = "Sortable";
const Context = /* @__PURE__ */ React.createContext({
  activeIndex: -1,
  containerId: ID_PREFIX,
  disableTransforms: false,
  items: [],
  overIndex: -1,
  useDragOverlay: false,
  sortedRects: [],
  strategy: rectSortingStrategy,
  disabled: {
    draggable: false,
    droppable: false
  }
});
function SortableContext(_ref) {
  let {
    children,
    id,
    items: userDefinedItems,
    strategy = rectSortingStrategy,
    disabled: disabledProp = false
  } = _ref;
  const {
    active,
    dragOverlay,
    droppableRects,
    over,
    measureDroppableContainers
  } = useDndContext();
  const containerId = useUniqueId(ID_PREFIX, id);
  const useDragOverlay = Boolean(dragOverlay.rect !== null);
  const items = reactExports.useMemo(() => userDefinedItems.map((item) => typeof item === "object" && "id" in item ? item.id : item), [userDefinedItems]);
  const isDragging = active != null;
  const activeIndex = active ? items.indexOf(active.id) : -1;
  const overIndex = over ? items.indexOf(over.id) : -1;
  const previousItemsRef = reactExports.useRef(items);
  const itemsHaveChanged = !itemsEqual(items, previousItemsRef.current);
  const disableTransforms = overIndex !== -1 && activeIndex === -1 || itemsHaveChanged;
  const disabled = normalizeDisabled(disabledProp);
  useIsomorphicLayoutEffect(() => {
    if (itemsHaveChanged && isDragging) {
      measureDroppableContainers(items);
    }
  }, [itemsHaveChanged, items, isDragging, measureDroppableContainers]);
  reactExports.useEffect(() => {
    previousItemsRef.current = items;
  }, [items]);
  const contextValue = reactExports.useMemo(
    () => ({
      activeIndex,
      containerId,
      disabled,
      disableTransforms,
      items,
      overIndex,
      useDragOverlay,
      sortedRects: getSortedRects(items, droppableRects),
      strategy
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeIndex, containerId, disabled.draggable, disabled.droppable, disableTransforms, items, overIndex, droppableRects, useDragOverlay, strategy]
  );
  return React.createElement(Context.Provider, {
    value: contextValue
  }, children);
}
const defaultNewIndexGetter = (_ref) => {
  let {
    id,
    items,
    activeIndex,
    overIndex
  } = _ref;
  return arrayMove(items, activeIndex, overIndex).indexOf(id);
};
const defaultAnimateLayoutChanges = (_ref2) => {
  let {
    containerId,
    isSorting,
    wasDragging,
    index,
    items,
    newIndex,
    previousItems,
    previousContainerId,
    transition
  } = _ref2;
  if (!transition || !wasDragging) {
    return false;
  }
  if (previousItems !== items && index === newIndex) {
    return false;
  }
  if (isSorting) {
    return true;
  }
  return newIndex !== index && containerId === previousContainerId;
};
const defaultTransition = {
  duration: 200,
  easing: "ease"
};
const transitionProperty = "transform";
const disabledTransition = /* @__PURE__ */ CSS.Transition.toString({
  property: transitionProperty,
  duration: 0,
  easing: "linear"
});
const defaultAttributes$1 = {
  roleDescription: "sortable"
};
function useDerivedTransform(_ref) {
  let {
    disabled,
    index,
    node,
    rect
  } = _ref;
  const [derivedTransform, setDerivedtransform] = reactExports.useState(null);
  const previousIndex = reactExports.useRef(index);
  useIsomorphicLayoutEffect(() => {
    if (!disabled && index !== previousIndex.current && node.current) {
      const initial = rect.current;
      if (initial) {
        const current = getClientRect(node.current, {
          ignoreTransform: true
        });
        const delta = {
          x: initial.left - current.left,
          y: initial.top - current.top,
          scaleX: initial.width / current.width,
          scaleY: initial.height / current.height
        };
        if (delta.x || delta.y) {
          setDerivedtransform(delta);
        }
      }
    }
    if (index !== previousIndex.current) {
      previousIndex.current = index;
    }
  }, [disabled, index, node, rect]);
  reactExports.useEffect(() => {
    if (derivedTransform) {
      setDerivedtransform(null);
    }
  }, [derivedTransform]);
  return derivedTransform;
}
function useSortable(_ref) {
  let {
    animateLayoutChanges = defaultAnimateLayoutChanges,
    attributes: userDefinedAttributes,
    disabled: localDisabled,
    data: customData,
    getNewIndex = defaultNewIndexGetter,
    id,
    strategy: localStrategy,
    resizeObserverConfig,
    transition = defaultTransition
  } = _ref;
  const {
    items,
    containerId,
    activeIndex,
    disabled: globalDisabled,
    disableTransforms,
    sortedRects,
    overIndex,
    useDragOverlay,
    strategy: globalStrategy
  } = reactExports.useContext(Context);
  const disabled = normalizeLocalDisabled(localDisabled, globalDisabled);
  const index = items.indexOf(id);
  const data = reactExports.useMemo(() => ({
    sortable: {
      containerId,
      index,
      items
    },
    ...customData
  }), [containerId, customData, index, items]);
  const itemsAfterCurrentSortable = reactExports.useMemo(() => items.slice(items.indexOf(id)), [items, id]);
  const {
    rect,
    node,
    isOver,
    setNodeRef: setDroppableNodeRef
  } = useDroppable({
    id,
    data,
    disabled: disabled.droppable,
    resizeObserverConfig: {
      updateMeasurementsFor: itemsAfterCurrentSortable,
      ...resizeObserverConfig
    }
  });
  const {
    active,
    activatorEvent,
    activeNodeRect,
    attributes,
    setNodeRef: setDraggableNodeRef,
    listeners,
    isDragging,
    over,
    setActivatorNodeRef,
    transform
  } = useDraggable({
    id,
    data,
    attributes: {
      ...defaultAttributes$1,
      ...userDefinedAttributes
    },
    disabled: disabled.draggable
  });
  const setNodeRef = useCombinedRefs(setDroppableNodeRef, setDraggableNodeRef);
  const isSorting = Boolean(active);
  const displaceItem = isSorting && !disableTransforms && isValidIndex(activeIndex) && isValidIndex(overIndex);
  const shouldDisplaceDragSource = !useDragOverlay && isDragging;
  const dragSourceDisplacement = shouldDisplaceDragSource && displaceItem ? transform : null;
  const strategy = localStrategy != null ? localStrategy : globalStrategy;
  const finalTransform = displaceItem ? dragSourceDisplacement != null ? dragSourceDisplacement : strategy({
    rects: sortedRects,
    activeNodeRect,
    activeIndex,
    overIndex,
    index
  }) : null;
  const newIndex = isValidIndex(activeIndex) && isValidIndex(overIndex) ? getNewIndex({
    id,
    items,
    activeIndex,
    overIndex
  }) : index;
  const activeId = active == null ? void 0 : active.id;
  const previous = reactExports.useRef({
    activeId,
    items,
    newIndex,
    containerId
  });
  const itemsHaveChanged = items !== previous.current.items;
  const shouldAnimateLayoutChanges = animateLayoutChanges({
    active,
    containerId,
    isDragging,
    isSorting,
    id,
    index,
    items,
    newIndex: previous.current.newIndex,
    previousItems: previous.current.items,
    previousContainerId: previous.current.containerId,
    transition,
    wasDragging: previous.current.activeId != null
  });
  const derivedTransform = useDerivedTransform({
    disabled: !shouldAnimateLayoutChanges,
    index,
    node,
    rect
  });
  reactExports.useEffect(() => {
    if (isSorting && previous.current.newIndex !== newIndex) {
      previous.current.newIndex = newIndex;
    }
    if (containerId !== previous.current.containerId) {
      previous.current.containerId = containerId;
    }
    if (items !== previous.current.items) {
      previous.current.items = items;
    }
  }, [isSorting, newIndex, containerId, items]);
  reactExports.useEffect(() => {
    if (activeId === previous.current.activeId) {
      return;
    }
    if (activeId != null && previous.current.activeId == null) {
      previous.current.activeId = activeId;
      return;
    }
    const timeoutId = setTimeout(() => {
      previous.current.activeId = activeId;
    }, 50);
    return () => clearTimeout(timeoutId);
  }, [activeId]);
  return {
    active,
    activeIndex,
    attributes,
    data,
    rect,
    index,
    newIndex,
    items,
    isOver,
    isSorting,
    isDragging,
    listeners,
    node,
    overIndex,
    over,
    setNodeRef,
    setActivatorNodeRef,
    setDroppableNodeRef,
    setDraggableNodeRef,
    transform: derivedTransform != null ? derivedTransform : finalTransform,
    transition: getTransition()
  };
  function getTransition() {
    if (
      // Temporarily disable transitions for a single frame to set up derived transforms
      derivedTransform || // Or to prevent items jumping to back to their "new" position when items change
      itemsHaveChanged && previous.current.newIndex === index
    ) {
      return disabledTransition;
    }
    if (shouldDisplaceDragSource && !isKeyboardEvent(activatorEvent) || !transition) {
      return void 0;
    }
    if (isSorting || shouldAnimateLayoutChanges) {
      return CSS.Transition.toString({
        ...transition,
        property: transitionProperty
      });
    }
    return void 0;
  }
}
function normalizeLocalDisabled(localDisabled, globalDisabled) {
  var _localDisabled$dragga, _localDisabled$droppa;
  if (typeof localDisabled === "boolean") {
    return {
      draggable: localDisabled,
      // Backwards compatibility
      droppable: false
    };
  }
  return {
    draggable: (_localDisabled$dragga = localDisabled == null ? void 0 : localDisabled.draggable) != null ? _localDisabled$dragga : globalDisabled.draggable,
    droppable: (_localDisabled$droppa = localDisabled == null ? void 0 : localDisabled.droppable) != null ? _localDisabled$droppa : globalDisabled.droppable
  };
}
[KeyboardCode.Down, KeyboardCode.Right, KeyboardCode.Up, KeyboardCode.Left];
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const mergeClasses = (...classes) => classes.filter((className, index, array) => {
  return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
}).join(" ").trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var defaultAttributes = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Icon = reactExports.forwardRef(
  ({
    color = "currentColor",
    size = 24,
    strokeWidth = 2,
    absoluteStrokeWidth,
    className = "",
    children,
    iconNode,
    ...rest
  }, ref) => {
    return reactExports.createElement(
      "svg",
      {
        ref,
        ...defaultAttributes,
        width: size,
        height: size,
        stroke: color,
        strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
        className: mergeClasses("lucide", className),
        ...rest
      },
      [
        ...iconNode.map(([tag, attrs]) => reactExports.createElement(tag, attrs)),
        ...Array.isArray(children) ? children : [children]
      ]
    );
  }
);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const createLucideIcon = (iconName, iconNode) => {
  const Component = reactExports.forwardRef(
    ({ className, ...props }, ref) => reactExports.createElement(Icon, {
      ref,
      iconNode,
      className: mergeClasses(`lucide-${toKebabCase(iconName)}`, className),
      ...props
    })
  );
  Component.displayName = `${iconName}`;
  return Component;
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Download = createLucideIcon("Download", [
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
  ["polyline", { points: "7 10 12 15 17 10", key: "2ggqvy" }],
  ["line", { x1: "12", x2: "12", y1: "15", y2: "3", key: "1vk2je" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ExternalLink = createLucideIcon("ExternalLink", [
  ["path", { d: "M15 3h6v6", key: "1q9fwt" }],
  ["path", { d: "M10 14 21 3", key: "gplh6r" }],
  ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", key: "a6xqqp" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const EyeOff = createLucideIcon("EyeOff", [
  [
    "path",
    {
      d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
      key: "ct8e1f"
    }
  ],
  ["path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242", key: "151rxh" }],
  [
    "path",
    {
      d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
      key: "13bj9a"
    }
  ],
  ["path", { d: "m2 2 20 20", key: "1ooewy" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Eye = createLucideIcon("Eye", [
  [
    "path",
    {
      d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
      key: "1nclc0"
    }
  ],
  ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Languages = createLucideIcon("Languages", [
  ["path", { d: "m5 8 6 6", key: "1wu5hv" }],
  ["path", { d: "m4 14 6-6 2-3", key: "1k1g8d" }],
  ["path", { d: "M2 5h12", key: "or177f" }],
  ["path", { d: "M7 2h1", key: "1t2jsx" }],
  ["path", { d: "m22 22-5-10-5 10", key: "don7ne" }],
  ["path", { d: "M14 18h6", key: "1m8k6r" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const LoaderCircle = createLucideIcon("LoaderCircle", [
  ["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const MessageCircle = createLucideIcon("MessageCircle", [
  ["path", { d: "M7.9 20A9 9 0 1 0 4 16.1L2 22Z", key: "vv11sd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const MessagesSquare = createLucideIcon("MessagesSquare", [
  ["path", { d: "M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z", key: "p1xzt8" }],
  ["path", { d: "M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1", key: "1cx29u" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Palette = createLucideIcon("Palette", [
  ["circle", { cx: "13.5", cy: "6.5", r: ".5", fill: "currentColor", key: "1okk4w" }],
  ["circle", { cx: "17.5", cy: "10.5", r: ".5", fill: "currentColor", key: "f64h9f" }],
  ["circle", { cx: "8.5", cy: "7.5", r: ".5", fill: "currentColor", key: "fotxhn" }],
  ["circle", { cx: "6.5", cy: "12.5", r: ".5", fill: "currentColor", key: "qy21gx" }],
  [
    "path",
    {
      d: "M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z",
      key: "12rzf8"
    }
  ]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const PhoneCall = createLucideIcon("PhoneCall", [
  [
    "path",
    {
      d: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z",
      key: "foiqr5"
    }
  ],
  ["path", { d: "M14.05 2a9 9 0 0 1 8 7.94", key: "vmijpz" }],
  ["path", { d: "M14.05 6A5 5 0 0 1 18 10", key: "13nbpp" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Play = createLucideIcon("Play", [
  ["polygon", { points: "6 3 20 12 6 21 6 3", key: "1oa8hb" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Plus = createLucideIcon("Plus", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Power = createLucideIcon("Power", [
  ["path", { d: "M12 2v10", key: "mnfbl" }],
  ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const RotateCw = createLucideIcon("RotateCw", [
  ["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", key: "1p45f6" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Send = createLucideIcon("Send", [
  [
    "path",
    {
      d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
      key: "1ffxy3"
    }
  ],
  ["path", { d: "m21.854 2.147-10.94 10.939", key: "12cjpa" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Settings = createLucideIcon("Settings", [
  [
    "path",
    {
      d: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z",
      key: "1qme2f"
    }
  ],
  ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Trash2 = createLucideIcon("Trash2", [
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", key: "4alrt4" }],
  ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2", key: "v07s0e" }],
  ["line", { x1: "10", x2: "10", y1: "11", y2: "17", key: "1uufr5" }],
  ["line", { x1: "14", x2: "14", y1: "11", y2: "17", key: "xtxkd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Type = createLucideIcon("Type", [
  ["polyline", { points: "4 7 4 4 20 4 20 7", key: "1nosan" }],
  ["line", { x1: "9", x2: "15", y1: "20", y2: "20", key: "swin9y" }],
  ["line", { x1: "12", x2: "12", y1: "4", y2: "20", key: "1tx1rr" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const UserRound = createLucideIcon("UserRound", [
  ["circle", { cx: "12", cy: "8", r: "5", key: "1hypcn" }],
  ["path", { d: "M20 21a8 8 0 0 0-16 0", key: "rfgkzh" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Video = createLucideIcon("Video", [
  [
    "path",
    {
      d: "m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5",
      key: "ftymec"
    }
  ],
  ["rect", { x: "2", y: "6", width: "14", height: "12", rx: "2", key: "158x01" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const X = createLucideIcon("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ZoomIn = createLucideIcon("ZoomIn", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["line", { x1: "21", x2: "16.65", y1: "21", y2: "16.65", key: "13gj7c" }],
  ["line", { x1: "11", x2: "11", y1: "8", y2: "14", key: "1vmskp" }],
  ["line", { x1: "8", x2: "14", y1: "11", y2: "11", key: "durymu" }]
]);
function UserAccountSettings() {
  const [state, setState] = reactExports.useState({ status: "checking" });
  const [busy, setBusy] = reactExports.useState(false);
  const [error, setError] = reactExports.useState("");
  reactExports.useEffect(() => {
    let active = true;
    const update = () => window.desktop.userAccountStatus().then((value) => {
      if (active) setState(value);
    }).catch(() => {
      if (active) {
        setState({ status: "offline" });
        setError("暂时无法读取用户账号状态。");
      }
    });
    const unsubscribe = window.desktop.onUserAccountChanged(() => {
      void update();
    });
    void update();
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);
  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      await action();
      setState(await window.desktop.userAccountStatus());
    } catch {
      setError("账号操作未完成，请重试。");
    } finally {
      setBusy(false);
    }
  };
  if (state.localMode) return jsxRuntimeExports.jsxs("div", { className: "settings-section", children: [
    jsxRuntimeExports.jsx("strong", { children: "本机工作区" }),
    jsxRuntimeExports.jsx("p", { children: "已启用免登录，启动后直接进入主界面。" })
  ] });
  const waiting = state.status === "signing-in";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "settings-section", "aria-label": "法的超级翻译器 用户账号", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "法的超级翻译器 用户账号" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: state.user ? state.user.name : "使用 Google 账号登录 法的超级翻译器" }),
    state.user && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
      state.user.email,
      state.user.plan ? " · 套餐：" + state.user.plan : ""
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [
      !state.user && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "primary-button", disabled: busy || waiting || state.status === "checking", onClick: () => void run(() => window.desktop.userAccountLogin()), children: waiting ? "等待 Google 登录…" : "使用 Google 登录" }),
      (state.user || state.status === "offline") && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "ghost-button", disabled: busy, onClick: () => void run(() => window.desktop.userAccountRefresh()), children: "刷新账号" }),
      (state.user || waiting || state.status === "offline") && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "ghost-button", disabled: busy, onClick: () => void run(() => window.desktop.userAccountLogout()), children: waiting ? "取消登录" : "退出登录" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { role: "status", children: error || state.message || (state.status === "signed-in" ? "已登录" : state.status === "checking" ? "正在读取登录状态…" : "未登录") })
  ] });
}
const signalIcon = "data:image/svg+xml,%3csvg%20width='16'%20height='16'%20viewBox='0%200%2016%2016'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%3e%3cpath%20d='M0.0618938%207H1.07089C1.22013%205.95667%201.59943%204.98756%202.15575%204.14571L1.43586%203.42581C0.711022%204.46404%200.226214%205.68225%200.0618938%207Z'%20fill='%233B45FD'%3e%3c/path%3e%3cpath%20d='M2.33812%202.34818L3.04523%203.05528C3.60952%202.48985%204.26999%202.02042%205%201.67363L5%200.581517C3.99507%200.988303%203.09161%201.59336%202.33812%202.34818Z'%20fill='%233B45FD'%3e%3c/path%3e%3cpath%20d='M6%200.252035L6%201.28988C6.63371%201.10128%207.30503%201%208%201C8.33952%201%208.6734%201.02417%209%201.07089V0.0618938C8.67241%200.0210433%208.33866%200%208%200C7.3094%200%206.63924%200.087506%206%200.252035Z'%20fill='%233B45FD'%3e%3c/path%3e%3cpath%20d='M10%200.252035V1.28988C10.899%201.55744%2011.7223%202.00074%2012.4301%202.57994L13.1403%201.86974C12.2407%201.11456%2011.1723%200.55377%2010%200.252035Z'%20fill='%233B45FD'%3e%3c/path%3e%3cpath%20d='M14.1303%202.85969L13.4201%203.56989C13.9993%204.27768%2014.4426%205.101%2014.7101%206L15.748%206C15.4462%204.82768%2014.8854%203.75936%2014.1303%202.85969Z'%20fill='%233B45FD'%3e%3c/path%3e%3cpath%20d='M15.9381%207L14.9291%207C14.9758%207.3266%2015%207.66048%2015%208C15%208.69497%2014.8987%209.36629%2014.7101%2010L15.748%2010C15.9125%209.36076%2016%208.6906%2016%208C16%207.66134%2015.979%207.32759%2015.9381%207Z'%20fill='%233B45FD'%3e%3c/path%3e%3cpath%20d='M15.4185%2011L14.3264%2011C13.9796%2011.73%2013.5102%2012.3905%2012.9447%2012.9548L13.6518%2013.6619C14.4066%2012.9084%2015.0117%2012.0049%2015.4185%2011Z'%20fill='%233B45FD'%3e%3c/path%3e%3cpath%20d='M12.5742%2014.5641L11.8543%2013.8442C11.0124%2014.4006%2010.0433%2014.7799%209%2014.9291V15.9381C10.3177%2015.7738%2011.536%2015.289%2012.5742%2014.5641Z'%20fill='%233B45FD'%3e%3c/path%3e%3cpath%20d='M8%2016V15C6.92554%2015%205.90876%2014.7583%205%2014.3265L5%2015.4183C5.92687%2015.7935%206.93978%2016%208%2016Z'%20fill='%233B45FD'%3e%3c/path%3e%3cpath%20d='M4%2015.7822L4%2014.7803L1.31716%2014.948C1.16703%2014.9573%201.04267%2014.833%201.05205%2014.6828L1.21973%2012H0.217779L0.0539996%2014.6205C0.00708404%2015.3711%200.628888%2015.9929%201.37954%2015.946L4%2015.7822Z'%20fill='%233B45FD'%3e%3c/path%3e%3cpath%20d='M0.581662%2011H1.6735C1.24175%2010.0912%201%209.07446%201%208H0C0%209.06022%200.206493%2010.0731%200.581662%2011Z'%20fill='%233B45FD'%3e%3c/path%3e%3cpath%20d='M8.00004%2014C11.3137%2014%2014%2011.3137%2014%208C14%204.68631%2011.3137%202.00003%208.00004%202.00003C4.68634%202.00003%202.00006%204.68631%202.00006%208C2.00006%208.81893%202.16412%209.59954%202.46118%2010.3108L2.00003%2014L5.68926%2013.5388C6.40048%2013.8359%207.1811%2014%208.00004%2014Z'%20fill='%233B45FD'%3e%3c/path%3e%3cstyle%3e@media%20(prefers-color-scheme:%20light)%20{%20path%20{%20fill:%233B45FD;%20}%20}%20@media%20(prefers-color-scheme:%20dark)%20{%20path%20{%20fill:%23FFFFFF;%20}%20}%20%3c/style%3e%3c/svg%3e";
const railWidth = 57;
const resizeHandleWidth = 3;
const topAccountBarHeight = 35;
const minWorkspaceWidth = 360;
function currentUsageDay() {
  const date = /* @__PURE__ */ new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function isAccountHidden(account) {
  return (account.platform === "telegram" || account.platform === "whatsapp") && account.hidden === true;
}
const platforms = {
  signal: { name: "Signal", color: "#3a76f0", iconSrc: signalIcon },
  whatsapp: { name: "WhatsApp", color: "#25d366" },
  telegram: { name: "Telegram", color: "#229ed9" },
  googlevoice: { name: "Google Voice", color: "#4285f4" },
  googlechat: { name: "Google Chat", color: "#34a853" },
  teams: { name: "Microsoft Teams", color: "#6264a7" },
  zoom: { name: "Zoom", color: "#2d8cff" }
};
const officialPlatformIcons = {"teams":"data:image/x-icon;base64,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","signal":"data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTAuMDYxODkzOCA3SDEuMDcwODlDMS4yMjAxMyA1Ljk1NjY3IDEuNTk5NDMgNC45ODc1NiAyLjE1NTc1IDQuMTQ1NzFMMS40MzU4NiAzLjQyNTgxQzAuNzExMDIyIDQuNDY0MDQgMC4yMjYyMTQgNS42ODIyNSAwLjA2MTg5MzggN1oiIGZpbGw9IiMzQjQ1RkQiPjwvcGF0aD4KPHBhdGggZD0iTTIuMzM4MTIgMi4zNDgxOEwzLjA0NTIzIDMuMDU1MjhDMy42MDk1MiAyLjQ4OTg1IDQuMjY5OTkgMi4wMjA0MiA1IDEuNjczNjNMNSAwLjU4MTUxN0MzLjk5NTA3IDAuOTg4MzAzIDMuMDkxNjEgMS41OTMzNiAyLjMzODEyIDIuMzQ4MThaIiBmaWxsPSIjM0I0NUZEIj48L3BhdGg+CjxwYXRoIGQ9Ik02IDAuMjUyMDM1TDYgMS4yODk4OEM2LjYzMzcxIDEuMTAxMjggNy4zMDUwMyAxIDggMUM4LjMzOTUyIDEgOC42NzM0IDEuMDI0MTcgOSAxLjA3MDg5VjAuMDYxODkzOEM4LjY3MjQxIDAuMDIxMDQzMyA4LjMzODY2IDAgOCAwQzcuMzA5NCAwIDYuNjM5MjQgMC4wODc1MDYgNiAwLjI1MjAzNVoiIGZpbGw9IiMzQjQ1RkQiPjwvcGF0aD4KPHBhdGggZD0iTTEwIDAuMjUyMDM1VjEuMjg5ODhDMTAuODk5IDEuNTU3NDQgMTEuNzIyMyAyLjAwMDc0IDEyLjQzMDEgMi41Nzk5NEwxMy4xNDAzIDEuODY5NzRDMTIuMjQwNyAxLjExNDU2IDExLjE3MjMgMC41NTM3NyAxMCAwLjI1MjAzNVoiIGZpbGw9IiMzQjQ1RkQiPjwvcGF0aD4KPHBhdGggZD0iTTE0LjEzMDMgMi44NTk2OUwxMy40MjAxIDMuNTY5ODlDMTMuOTk5MyA0LjI3NzY4IDE0LjQ0MjYgNS4xMDEgMTQuNzEwMSA2TDE1Ljc0OCA2QzE1LjQ0NjIgNC44Mjc2OCAxNC44ODU0IDMuNzU5MzYgMTQuMTMwMyAyLjg1OTY5WiIgZmlsbD0iIzNCNDVGRCI+PC9wYXRoPgo8cGF0aCBkPSJNMTUuOTM4MSA3TDE0LjkyOTEgN0MxNC45NzU4IDcuMzI2NiAxNSA3LjY2MDQ4IDE1IDhDMTUgOC42OTQ5NyAxNC44OTg3IDkuMzY2MjkgMTQuNzEwMSAxMEwxNS43NDggMTBDMTUuOTEyNSA5LjM2MDc2IDE2IDguNjkwNiAxNiA4QzE2IDcuNjYxMzQgMTUuOTc5IDcuMzI3NTkgMTUuOTM4MSA3WiIgZmlsbD0iIzNCNDVGRCI+PC9wYXRoPgo8cGF0aCBkPSJNMTUuNDE4NSAxMUwxNC4zMjY0IDExQzEzLjk3OTYgMTEuNzMgMTMuNTEwMiAxMi4zOTA1IDEyLjk0NDcgMTIuOTU0OEwxMy42NTE4IDEzLjY2MTlDMTQuNDA2NiAxMi45MDg0IDE1LjAxMTcgMTIuMDA0OSAxNS40MTg1IDExWiIgZmlsbD0iIzNCNDVGRCI+PC9wYXRoPgo8cGF0aCBkPSJNMTIuNTc0MiAxNC41NjQxTDExLjg1NDMgMTMuODQ0MkMxMS4wMTI0IDE0LjQwMDYgMTAuMDQzMyAxNC43Nzk5IDkgMTQuOTI5MVYxNS45MzgxQzEwLjMxNzcgMTUuNzczOCAxMS41MzYgMTUuMjg5IDEyLjU3NDIgMTQuNTY0MVoiIGZpbGw9IiMzQjQ1RkQiPjwvcGF0aD4KPHBhdGggZD0iTTggMTZWMTVDNi45MjU1NCAxNSA1LjkwODc2IDE0Ljc1ODMgNSAxNC4zMjY1TDUgMTUuNDE4M0M1LjkyNjg3IDE1Ljc5MzUgNi45Mzk3OCAxNiA4IDE2WiIgZmlsbD0iIzNCNDVGRCI+PC9wYXRoPgo8cGF0aCBkPSJNNCAxNS43ODIyTDQgMTQuNzgwM0wxLjMxNzE2IDE0Ljk0OEMxLjE2NzAzIDE0Ljk1NzMgMS4wNDI2NyAxNC44MzMgMS4wNTIwNSAxNC42ODI4TDEuMjE5NzMgMTJIMC4yMTc3NzlMMC4wNTM5OTk2IDE0LjYyMDVDMC4wMDcwODQwNCAxNS4zNzExIDAuNjI4ODg4IDE1Ljk5MjkgMS4zNzk1NCAxNS45NDZMNCAxNS43ODIyWiIgZmlsbD0iIzNCNDVGRCI+PC9wYXRoPgo8cGF0aCBkPSJNMC41ODE2NjIgMTFIMS42NzM1QzEuMjQxNzUgMTAuMDkxMiAxIDkuMDc0NDYgMSA4SDBDMCA5LjA2MDIyIDAuMjA2NDkzIDEwLjA3MzEgMC41ODE2NjIgMTFaIiBmaWxsPSIjM0I0NUZEIj48L3BhdGg+CjxwYXRoIGQ9Ik04LjAwMDA0IDE0QzExLjMxMzcgMTQgMTQgMTEuMzEzNyAxNCA4QzE0IDQuNjg2MzEgMTEuMzEzNyAyLjAwMDAzIDguMDAwMDQgMi4wMDAwM0M0LjY4NjM0IDIuMDAwMDMgMi4wMDAwNiA0LjY4NjMxIDIuMDAwMDYgOEMyLjAwMDA2IDguODE4OTMgMi4xNjQxMiA5LjU5OTU0IDIuNDYxMTggMTAuMzEwOEwyLjAwMDAzIDE0TDUuNjg5MjYgMTMuNTM4OEM2LjQwMDQ4IDEzLjgzNTkgNy4xODExIDE0IDguMDAwMDQgMTRaIiBmaWxsPSIjM0I0NUZEIj48L3BhdGg+CjxzdHlsZT5AbWVkaWEgKHByZWZlcnMtY29sb3Itc2NoZW1lOiBsaWdodCkgeyBwYXRoIHsgZmlsbDojM0I0NUZEOyB9IH0KQG1lZGlhIChwcmVmZXJzLWNvbG9yLXNjaGVtZTogZGFyaykgeyBwYXRoIHsgZmlsbDojRkZGRkZGOyB9IH0KPC9zdHlsZT4KPC9zdmc+","whatsapp":"data:image/webp;base64,UklGRvwKAABXRUJQVlA4WAoAAAAQAAAAvwAAvwAAQUxQSJgDAAABoFVtT17bioRIiAQkVAIOFg42DmYdFAdMBz0OkFAJkRAJuZh/LYXv6lxExATQgDnEvNW9qZq/NdXW6ppjYAKXQ96a+aXWtryAwmk7vNtji4IFL5t690eNKHBu5nfdk0yPU/Obt8QzWzbzAVpdJsW5+TA1TYgf5kPVKnORzXy8VeYh1QddZQ78MB93lQk8zIeueXSL+vA1jox3n2KVYf0zn6SmMUnziVYZUDSfqqbR8ObT3Xgooj5hlYH8mU/Z0jAePu3HGHj3ie88AFGfusrtRH3yKjcL5tPXcKtgDqCFG/2ZY/h3mz+H8e8mwXG0cItgQLiFG4g6lCbdiTqYKp2xOpzKfe0O6N7VwyF9dJQc1L9uxFAx6YTVYVXuY3Ngty6SQxs7EMXG5Lrq4LbLksObLxLFx/ia6gDvl0SHeLlCMdIL/jnI62miKBmfVR3m9SRxnE3OqUB5PUUcajmjYlVOEMfa+LcKlq+/KVrGvySHO/+ieLUfFgd8+a4iVr5iQ8z4m+SQp28aZu0LcdD5U0Itf9pRa58cdeN3ETZf3lXcyrsDN30jDjy/ROTSS0GuvBzIHS8OPRMt2AWijF0mKtgVooZdIzLsjNjB54BeiOjFjF5e0StP9GpD7z/4mqKn+Bl65v/7aeiZoqf4NfTaDt8TvVrQWzN6OaIXA3qB0WMy7IyoYdeICnaFKGOXiQJ2CxFjR0R0IHe8FOTKS0IuvjBy8kKK20FvC2713YJbfMcGG31sqP33KaOWPjFq8okaZo2+TJilb9gQM/6GCmKVvl4QW76jhpfSjxmv9AsbWko/r2jV39jAkt+oYFXpRMFKzqAnUpVOFQNKzqEVp0ons6GkchatKGU6XzFSunDBKF5BO0KVLmXDR+UayvgkurqhU+lyMWxUrqOITaIeCzKFumTFRbkPEkPFhHpNqCTqd8VkpZ53RHbqmhUP5b5IFA0V6l0MCxXqPxgSFuiOwYAIdM+EQ6K7JhAs0X2DIWCB7hx0fhbo3qKzU6G7i85Nhe7P+8x2piGu81pplMnmZInGKTojFRopl/kUpsEmnYtFGq88Z9KEhpx0FpZp1PKcw8408Kjj04UGn3VsttL45TkwW5mmKM9RVaFpynNAVoSmKk8di61M8006jpaZ5rw8bQRWFpo4p3a3lphmL2m/jbXMBGJ8Hv1pWZiglFiOfo6SmDBdcml2jbWSAxO4HGJea2uq9s5U215LjoFpwFZQOCA+BwAA0DIAnQEqwADAAD6ZRptKJaQiIas0eniwEwlN3BPzsaQCvzyQ/W/030kLC/jN1EPB2k55P9L6n/MI/V39Yusz5jv2J9YD0yf4z1AP7f/lutc9Az9ivTn9mf9zvTA1Unzn/hPww/QDy98968LpaFn10Y4+St+PMfJ5jvx/wBgXKXAnEXWJ0gvScmAZBaTAgUIUKeYlBqXZAA1vr6bzrTvT/EYS4GP/KHuqBTMAt6+Ka8I9fTPz2smMCfB/wDMFoXrQUOjIVZiqYctyGyHP6Y6/3XUX8KJSt+iDg8rho0ZhVj0xWO/NqVloK+yXLxfiTqmQkw/QyqFW+3lH5tuNHeuAS/Uqed6l6z3J7JvsQTadiig2DyI1tThEDy+7KHOdFlYw9AHAz9SEl7kJIQ549iBSvDtZUjmuVmTXZNXXAJj9+EQ6BFxL8RIpkO3TFPBZu+f7lO7dzOi5EV7fqsEaOKhp1P2XB231LBnhX4L7XML/yB8BcEn5sGWgK9pDcYEhr1VMQ4EWahYnSULtpFG6xKuHPwPREyujr/8okxLauX1fIAD++506/DppAfCPQ6JVB8OnO/BkARf4dOd+DIb/OD6o2N4sDCfTE4d5WwloOSZlFKkuIaj3odf1HQCnV18xrVThcxgQqo28J57kZswqO2saJP9oftosCE8eLgTcTiHz5u6kMr7iSnwCmF+ryRPER6igf34Bojx8RgqGvImRGnLyMAfl+VjC/zhF0OSN+isfSe8t3q33cf7jmfFj92LsGM4loJ9k5sKBXnhxwTs0rimEQA05vl4lEfEJySHAFB6DcCx0NVT7ye8Gaeho7zdSqoNx1HKza0f/Gk0gwmcHwb9/zkEfctraBUzDmQB43WKARkkwndpoC3eQpTKTbTbSdYuHnvRWzhTFgXpo5EykqL6yLkaBlZm3NU3K/SB5dovNUTCKzumuf94+GUSiD0x1TP2xcQ3qGZu61gxlCSK/rbUxbyZLwpxnolRWL3Bcpc9W058F0mSk05+pFSkaNPF9R2cWUFWQiWm8V3JE58wOgR+2lMn6gmGfmu3/NBGfZ+W/rmEUPoOmdGsUPF8BySzgmALMiolmlBUs9WUfGGbPsfCNcBGd+0CVhFqO3sstxKRj2LYWoABOOhLX+IdmeL9psLrd9/opBZQ4Fbsrfkvmqi1xaXhSwVrPtDWc3ue5ORn5fzqyUoBpdIWgJW2JeqOwyaN+WQoD1YiFso4XF3nk17lZKgpO8jI3y21ROa7nh0nQGCA1l9MhkECS8RtgA4+peeSNj0zCeoaJNIltEMvz/3EcwdGjVOeCzPLLa7FaX2hyhb1gtu/xg8CBUqcf4p2PJCHE82CL0rTpMZMeuT/nL4Nltc0Sww/7/xSWJostssdFRUlzF9ga6MGADXsNYHy0U/KnrmeSpnQ8SBTBmOmDXLvnlVhT8SbGtwhrVYVV9kOepVkMlfpzzr26nVhJ74QztVGD3p+aGTCmpOr4p+2d3sN+a8Iho2PLwZMGCBUtYqDsbE30Zqyxb/OBkUg+YSUT7meXSlN9hKW09DLKiH6D2MKIf/bQgGlsJfdCVSfjUH/xVb6NUXkxMEowNofFf4DjDVMvXoRI8c0ANzdvh490l+q4u6TRwNtIehw2va8XA+Hi1jyjt7zE5r04uRWUpI/jMDGVCP5njkzCU7DwmSc72YEzAlgji8RpVDKcaUUrfltCESRxwu7axBTazlmBu4D80qToWazuUOuSof4Z4XKhtFk25S1o5CChn0jdTAqNIdI1N65Cf5LtNQW59jxLS52bdiehn5DcC7n0QIlCgHRNOXeCZoRG/iBcq3j+UljT62TCYeOg/Y2iHXIqylyJsxtbD/QBG8boB+VR8qyuu8UAZJbhzMzamkKm2QfkQAP2UXWvJTRYsP6mh30LtZ48Ega6GfBypvnctjO7XC5BNdUy157hwDtXqb/rQ0iWu2Y+8V6CHYWQD8NFyISvLNWMC4uPfjR/nQsjqy7RoIntt2Xx72O+/58OtPli0SlAZPGVDv8l3nEGoVEI81k8gWLQNnHa7EzkVZNMmlZsQ/6yy5W4GS7aEBI3mHZfLJdWyTzBtwguwiCl/Pn0VpQcWVGvKR+Ie5QdhsQ33rraS5MlS7c9rxo9ACzTDbdDBVWwhiFrtBQD7bBuwSOfz6dcirKbsYgrJRXJknG8OVeKaZPLE8nBQfnJAHSQ9BJMAIkPCOEzD3M8mvqiQ7s4CEmtmFWX1Fv+IqcVNwGIT8Q6L0Q+e/Y8ch3veRJqMz5/W/s8zup3fV32Ct2bOhVZkYI2bJMenvuiqeLZ2kdjsP3WUrf8i+QrzbG6ox2kS8w/7cuRadg3rMk9H2UTR54GhLnjzCjz7cbypgYBXG2uDCyf5PKvAVRBuNp/J3bwnxF0ad3ABeIX5HzOWOWd7o+LMLOWWy2KjFn5N56/TFwjVEbgvfxDoZUEZ+Ie+/EOgARf4h5J+IdAAAAA","telegram":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjgiIGhlaWdodD0iMTI4IiB2aWV3Qm94PSIwIDAgMTI4IDEyOCI+CiAgPGRlZnM+CiAgICA8bGluZWFyR3JhZGllbnQgaWQ9InRsb2dvLWEiIHgxPSI1MCUiIHgyPSI1MCUiIHkxPSIwJSIgeTI9Ijk5LjI1OCUiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjMkFBQkVFIi8+CiAgICAgIDxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzIyOUVEOSIvPgogICAgPC9saW5lYXJHcmFkaWVudD4KICA8L2RlZnM+CiAgPGcgZmlsbD0ibm9uZSIgZmlsbC1ydWxlPSJldmVub2RkIj4KICAgIDxjaXJjbGUgY3g9IjY0IiBjeT0iNjQiIHI9IjY0IiBmaWxsPSJ1cmwoI3Rsb2dvLWEpIiBmaWxsLXJ1bGU9Im5vbnplcm8iLz4KICAgIDxwYXRoIGZpbGw9IiNGRkYiIGZpbGwtcnVsZT0ibm9uemVybyIgZD0iTTI4Ljk3MDAzNzYsNjMuMzI0NDI0OCBDNDcuNjI3MzM3Myw1NS4xOTU3MzU3IDYwLjA2ODQ1OTQsNDkuODM2ODA2MyA2Ni4yOTM0MDM2LDQ3LjI0NzYzNjYgQzg0LjA2Njg4NDUsMzkuODU1MDMxIDg3Ljc2MDA2MTYsMzguNTcwODU2MyA5MC4xNjcyMjI3LDM4LjUyOCBDOTAuNjk2NjU1NSwzOC41MTkxMjU4IDkxLjg4MDQyNzQsMzguNjUwMzM1MSA5Mi42NDcyMjUxLDM5LjI3MjUzODUgQzkzLjI5NDY5NCwzOS43OTc5MTQ5IDkzLjQ3MjgzODcsNDAuNTA3NjIzNyA5My41NTgwODY1LDQxLjAwNTczODEgQzkzLjY0MzMzNDUsNDEuNTAzODUyNSA5My43NDk0ODg1LDQyLjYzODU3IDkzLjY2NTEwNDEsNDMuNTI1MjA1MiBDOTIuNzAxOTUyOSw1My42NDUxMTgyIDg4LjUzNDQxMzMsNzguMjAzNDc4MyA4Ni40MTQyMDU3LDg5LjUzNzk1NDIgQzg1LjUxNzA2NjIsOTQuMzMzOTk1OCA4My43NTA1NzEsOTUuOTQyMDg0MSA4Mi4wNDAzOTkxLDk2LjA5OTQ1NjggQzc4LjMyMzc5OTYsOTYuNDQxNDY0MSA3NS41MDE1ODI3LDkzLjY0MzI2ODUgNzEuOTAxODc0Myw5MS4yODM2MTQzIEM2Ni4yNjkwNDE0LDg3LjU5MTIyMTIgNjMuMDg2ODQ5Miw4NS4yOTI2OTUyIDU3LjYxOTIwOTUsODEuNjg5NjAxNyBDNTEuMzAwNDA1OCw3Ny41MjU2MDM4IDU1LjM5NjYyMzIsNzUuMjM2OTk4MSA1OC45OTc2OTExLDcxLjQ5Njc3NjEgQzU5Ljk0MDEwNzYsNzAuNTE3OTQyMSA3Ni4zMTU1MzAyLDU1LjYyMzIyOTMgNzYuNjMyNDc3MSw1NC4yNzIwNDU0IEM3Ni42NzIxMTY1LDU0LjEwMzA1NzMgNzYuNzA4OTAzOSw1My40NzMxNDk2IDc2LjMzNDY4NjcsNTMuMTQwNTM1MiBDNzUuOTYwNDY5NSw1Mi44MDc5MjA4IDc1LjQwODE1NzMsNTIuOTIxNjYyIDc1LjAwOTU5MzMsNTMuMDEyMTIxMyBDNzQuNDQ0NjQxLDUzLjE0MDM0NDcgNjUuNDQ2MTE3NSw1OS4wODgwMzUxIDQ4LjAxNDAyMjgsNzAuODU1MTkyMiBDNDUuNDU5ODIxOCw3Mi42MDkxMDM3IDQzLjE0NjMwNTksNzMuNDYzNjY4MiA0MS4wNzM0NzUxLDczLjQxODg4NTkgQzM4Ljc4ODM0NTMsNzMuMzY5NTE2OSAzNC4zOTI2NzI1LDcyLjEyNjgzODggMzEuMTI0OTQxNiw3MS4wNjQ2MjgyIEMyNy4xMTY5MzY2LDY5Ljc2MTc4MzggMjMuOTMxNDU0LDY5LjA3Mjk2MDUgMjQuMjA4ODM4LDY2Ljg2MDMyNzYgQzI0LjM1MzMxNjcsNjUuNzA3ODUxNCAyNS45NDAzODMyLDY0LjUyOTIxNzIgMjguOTcwMDM3Niw2My4zMjQ0MjQ4IFoiLz4KICA8L2c+Cjwvc3ZnPgo=","googlevoice":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAABUFBMVEUAAABAv0A0qVI0qFMzqFM0p1I0qVQ0qFM0qFMzqVMzqlU0p1M0qFM0qFI0p1M0qFQrqlUwr1A1qlU0qFM1qFM1qFQzp1I0qFM0qFMzqVNAn2A0qFMyqVM1qFI0qFM1qlUzplM0qFM0qFM1qFM0qVM0qVM0qFMchTseij8hjUEkkEQqmUkypVAvoE4YgDgZgTggij8olkgzp1IZgTosnUsbhDspmEgzp1MYgDgrnEochjwun00rm0opmUk0qFQlkUQYgDg0p1QYgDgzqFMYgDgZgDg0qVQXgTcagDcVgEAYgDkXgDgrnEsAgEAYgDgun00YgDg1p1IYgDgmlEYXgTcZfzYYgDgXgDcYgTgVgDUYgDgYgDkggEAol0k1p1Q0qFQ1qFM0qFMyqFIzp1QqmUormkool0c2p1Mrmko0p1IggEA0qFMol0gYgDgtnkw1p1S40mFYAAAAcHRSTlMABH/T38Ork3tfPGv/66NPDBAY97NbS9fviwjPR5u/MCj782/jU6////////+n///////M7f///+P+/////4//80Dbn7+bt288DMuD+ATr3d9Xk9tPNNPvfxj3ixC6Q2eH5zh34dX6NMVjCNvz152DOLIezAAAAvpJREFUeAHs19OCY0EUheEda7Vtu7vStm3bGM+8/+1YlexdqUqf3OV7gPUHh5SXE3l5eT5/IBgKR6KxuI9yIoE/CgqLiikbJaVkEMB/ysoryFVlFVBdU0sSpKirJxe+BvwUKDUFdI1NDvth/FYlFcAoLCFLfiBTAZyqZrISb0HGAlit9WTBVwVkLIDX0uZwiBsLkEQoE187LAoQtVEGHYBFAaKWejLrhE0BstZmMqktg00BBlUlZFAP2BRgUkgGUVgVurp7evv6IWgi2QCsCuqH5ODQMDiNJBsZtSqo38bGJ8CoJ9FkcgqCcj3w2/QM0tWRSKnkLARFXEAl55CuwhCQC/Nc4LuFCeHbCgGxUC4E1AJSlRXLAblQIwXUHPNzChYNhSUxkJyxPtmWlVhYITGgpiegK/ARb1VJhVCxIaDGkSJOvDUlFNaLyRQYG4YuRrwNxRfCPjIG1BB0UeJtKq0g7DOBQct755bSCsI+E0j2QxMmwTZTmPcRG9D0QRMiwY5KK8wTWQR6oQmSYFNphV1mnw/0WH6DvX29cMDt06FK0w3NEUmOleakjRin6YUu/Ke6xkeSs9QLZRt57Fzf976woe97X9i60Pe9L1zq+94Xrq71fe8LN/q+94XbC33f+8KGvu99Ye8OyG2hHg6F4vulEnK1Yl+oqAaqH8hRSbttoU1uG92DLwj7QIIcPQoFYR8tHeTGFxIK/D7QUkRuSp+EAr8PtMbJzXOZWND2sy8cQSjw+8BTM7l5kQv6ftaFebnQJr+LumiQCvy+e8EXBuvNWwhCxY6FFTCGlHrnVYHmuf3vhiAI+8jNC7PvbeGojNk3FebJ0fMTs28qtJGj0hC3LxdaS8iR75HblwvP5Oy+ndkXC+/JXckKsy8UCmopG/cflE4sVFJ29jYubAotHylrtzfXUsH57iy4urwwF57i9EqfNs4NhfJS8sDZ8T5f+NxBXtnc2Vb/+fJtoMAX4Wekbm/Ow93VJRc8CmfhlZcPnLEbvmAUjIJRAAAbRCSTsXTTKQAAAABJRU5ErkJggg==","googlechat":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxOTIiIGhlaWdodD0iMTkyIiBmaWxsPSJub25lIj48cmVjdCB3aWR0aD0iMTYwIiBoZWlnaHQ9Ijk2IiB4PSIxNiIgeT0iMjgiIGZpbGw9IiMwMEFGNTciIHJ4PSI0OCIvPjxwYXRoIGZpbGw9IiMwRUJDNUYiIGQ9Ik0xMzMgNDhjMjguMTY3IDAgNTEgMjIuODM0IDUxIDUxIDAgMjguMTY3LTIyLjgzMyA1MS01MSA1MUg5Ni42MjRsLTM0Ljg1NyAyMy4wNjRjLTMuODYgMi41NDQtNS43ODkgMy44MTYtNy4zNzIgMy45MmE2IDYgMCAwIDEtNS42MTItMy4wMjJDNDggMTcyLjU4MyA0OCAxNzAuMjcxIDQ4IDE2NS42NDlWMTQ4LjgxQzI1LjEyMSAxNDMuNzggOCAxMjMuMzkgOCA5OWMwLTI4LjE2NiAyMi44MzQtNTEgNTEtNTFoNzR6Ii8+PG1hc2sgaWQ9ImEiIHdpZHRoPSIxNzYiIGhlaWdodD0iMTI5IiB4PSI4IiB5PSI0OCIgbWFza1VuaXRzPSJ1c2VyU3BhY2VPblVzZSIgc3R5bGU9Im1hc2stdHlwZTphbHBoYSI+PHBhdGggZmlsbD0iIzBFQkM1RiIgZD0iTTEzMyA0OGMyOC4xNjcgMCA1MSAyMi44MzQgNTEgNTEgMCAyOC4xNjctMjIuODMzIDUxLTUxIDUxSDk2LjcyMmwtMzkuNDI4IDI1Ljg5NmMtMy45OSAyLjYyLTkuMjk0LS4yNDItOS4yOTQtNS4wMTVWMTQ4LjgxQzI1LjEyMSAxNDMuNzggOCAxMjMuMzkgOCA5OWMwLTI4LjE2NiAyMi44MzQtNTEgNTEtNTFoNzR6Ii8+PC9tYXNrPjxnIG1hc2s9InVybCgjYSkiPjxyZWN0IHdpZHRoPSIxNjAiIGhlaWdodD0iOTYiIHg9IjE2IiB5PSIyOCIgZmlsbD0iIzBFQkM1RiIgcng9IjQ4Ii8+PHJlY3Qgd2lkdGg9IjE2MCIgaGVpZ2h0PSI5NiIgeD0iMTYiIHk9IjI4IiBmaWxsPSJ1cmwoI2IpIiByeD0iNDgiLz48cGF0aCBzdHJva2U9IiNmZmYiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSIxMiIgZD0iTTYyIDk0czguODQgMTggMzQgMTggMzQtMTcuMTgyIDM0LTE3LjE4MiIvPjwvZz48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImIiIHgxPSI5NiIgeDI9Ijk2IiB5MT0iMjgiIHkyPSIxMjQiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBvZmZzZXQ9Ii4wOSIgc3RvcC1jb2xvcj0iIzk0RDRGRiIvPjxzdG9wIG9mZnNldD0iLjI4IiBzdG9wLWNvbG9yPSIjNzhDOUZGIi8+PHN0b3Agb2Zmc2V0PSIuODgiIHN0b3AtY29sb3I9IiMwMUFFNTgiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjwvc3ZnPg==","zoom":"data:image/x-icon;base64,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Cv/zWAr//vXx///////4Ww7/+VoL//tbC//+iE7////////Msv/+Xw///WER//1jFP/8ZhXi2E4K8dlOCf/bTwn/3FAJ/95QCf/oe0b//vf0///////zsZH/5lMK/+hUCv/pVAr/61UK/+xVCv/4vaD///////aRX//zWAr/9FgK//ZZC///9fH///////tcDv/8Wwv//lwL//+JTv///////8yz//1iE//8ZBX//GYY//tnG+/aTwn73E8J/95QCf/fUQr/4VEK/+JSCv/rfEb//vj0///////1spH/6lUK/+xVCv/tVgr/71YK//q+oP//////+JJf//VZC//3WQv/+FoL///18f///////V0O//9cC//+Xg3//oxS///////+zrX//GUX//tnGv/7aRz/+msf+t1QCfvfUAn/4FEK/+JSCv/kUgr/5VMK/+dTCv/ufkb//vj0///////3s5H/71YK//BXCv/yVwr/+r6g///////5kl//+FoL//paC//7Wwv///Xx////////XxD//l8P//1hEv/+jlX///////7Ptv/7aRz/+mse//ptIf/5byP64FEK8eFRCv/jUgr/5VMK/+ZTCv/oVAr/6VQK/+tVCv/ygkv//vn2///////4sY3/81gK//RYC//7upr///////udbv/7Wgv//FsL//5gEf///Pr///////5sIv/9YhP//GQW//2aZ////////cuw//psIP/5biP/+HAl//hyJ+/jUgrk5FIK/+ZTCv/nVAr/6VQK/+tVCv/tXxj/72Ea//BhGv/2j1z///z6///////6qoL/91kL//uWZP///////+XY//5uKP//XxD//7WQ/////////////sCg//xqHv/7djD//uHR///////8rID/+W8k//hxJ//3cyn/93Us4uZSCsnnUwr/6VQK/+pVCv/vbS3//Oba//////////////////////////////////7x6//6Wgv//F0O///Zx//////////////7+P////////v5///69/////////v6///+/f///////uXX//h0K//4cyn/93Ur//Z3Lv/2eC/H6VQLqupUCv/rVQr/7VUK//esh//96d7//ene//3p3v/+6d7//une//7p3v/+59z//aR4//1bC//+XAv//2UX//+7mf//+PT///38//7dzP/9jFH//IlM//7byP///fz///n2//zIrP/4ezb/93Qr//Z2Lf/2eDD/9Xoy//R8NajrVgp97FUK/+5WCv/wVgr/8VcK//NYCv/0WAv/9lkL//hZC//5Wgv/+1oL//xbC//+XAv//10M//5eDv/+YBH//WIT//xkFv/8Zxn/+2gb//pqHf/6bCD/+W4i//lxJv/4cif/93Qq//d2LP/2eC//9Xky//V7NP/0fTf/8344e+9VCD/vVgr/8VcK//JXCv/0WAr/9lkL//dZC//5Wgv/+loL//xbC//9Wwv//1wL//5eDv/+YBD//WIT//xkFf/8Zhj/+2ga//tqHf/6ax//+W0i//lvJP/4cSf/93Mp//d1LP/2dy7/9nkx//V7M//0fTb/9H84//OBO//yhDw8/0AABPJXCuT0WAr/9VgL//dZC//4Wgv/+loL//tbC//9Wwv//1wL//9dDf/+Xw///WES//1jFP/8ZRf/+2cZ//tpHP/6ax//+W0h//lvJP/4cSb/+HMp//d1K//2dy7/9ngw//V6M//0fDX/9H44//OAOv/zgj3/8oU/5f+ZMwUAAAAA9VgKffZZC//4WQv/+VoL//tbC//9Wwv//lwL//9dDP/+Xw///WER//1jFP/8ZRb//GcZ//toG//6ah7/+mwg//luI//4cCX/+HIo//d0Kv/3di3/9ngw//V6Mv/1fDX/9H43//OAOv/zgjz/8oM///GFQf/wh0R7AAAAAAAAAAD/YhQN+VoL4/taC//8Wwv//lwL//9cDP/+Xg7//mAR//1iE//8ZBb//GYY//toG//6ah3/+mwg//luIv/5cCX/+HIn//d0Kv/3dSz/9ncv//V5Mf/1ezT/9H02//R/Of/zgTv/8oM+//KFQP/xh0P/8IlG4uqVQAwAAAAAAAAAAAAAAAD8WQpN/VsL/f9cC//+Xg3//mAQ//1iEv/9ZBX//GYX//tnGv/7aR3/+msf//ltIv/5byT/+HEn//dzKf/3dSz/9ncu//Z5Mf/1ezP/9H02//R/OP/zgTv/8oI9//KEQP/xhkL/8YhF//CKR/3ujUhKAAAAAAAAAAAAAAAAAAAAAAAAAAD/Xg14/l8P//1hEv/9YxT//GUX//tnGf/7aRz/+mse//ptIf/5byP/+HEm//hzKP/3dCv/9nYt//Z4MP/1ejP/9Hw1//R+OP/zgDr/84I9//KEP//xhkL/8YhE//CKR//vjEn/8I5MdQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD9YxVv/GUW/fxmGf/7aBv/+moe//psIP/5biP/+HAl//hyKP/3dCr/93Yt//Z4L//1ejL/9Xw0//R+N//zfzn/84E8//KDPv/yhUH/8YdE//CJRv/wi0n/741L/u2PToAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8ZxpN+2od4/psIP/5biL/+XAl//hxJ//3cyr/93Us//Z3L//1eTH/9Xs0//R9Nv/0fzn/84E7//KDPv/yhUD/8YdD//CJRf/wi0j/74xK/++OTeLuj05LAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/dicN+W4lffhwJuX4cyn/93Ur//Z3Lv/2eTH/9Xsz//R9Nv/0fjj/84A7//KCPf/yhED/8YZC//GIRf/wikf/74xK/++OTOTvkE586pVVDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/2YzBfd3LT73eDF99XoyqvV8Nsj0fjfn84A67vOCPP3yhD/98YZB7vGIRObwikfI74xKqu+OTHzvkE4+/4BABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/wAA//wAAD/4AAAf8AAAD+AAAAfAAAADgAAAAYAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAYAAAAHAAAAD4AAAB/AAAA/4AAAf/AAAP/8AAP8="};
for (const [key, iconSrc] of Object.entries(officialPlatformIcons)) platforms[key].iconSrc = iconSrc;
function PlatformIcon({ platform, className = "platform-icon" }) {
  const [failed, setFailed] = reactExports.useState(false);
  reactExports.useEffect(() => setFailed(false), [platform]);
  if (failed || !platforms[platform].iconSrc) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "span",
      {
        className: `${className} service-icon platform-icon-fallback`,
        style: { background: platforms[platform].color },
        "aria-hidden": "true",
        children: platforms[platform].name.slice(0, 1).toUpperCase()
      }
    );
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("img", { className: className + " service-icon", src: platforms[platform].iconSrc, alt: "", "aria-hidden": "true", draggable: false, onError: () => setFailed(true) });
}
function UpdateCheckButton({
  buttonHost,
  onNotice,
  onDialogOpenChange
}) {
  const [checking, setChecking] = reactExports.useState(false);
  const [checkDialog, setCheckDialog] = reactExports.useState(false);
  const [checkResult, setCheckResult] = reactExports.useState("");
  const [github, setGithub] = reactExports.useState(null);
  const [tokenInput, setTokenInput] = reactExports.useState("");
  const [savingToken, setSavingToken] = reactExports.useState(false);
  const [editingToken, setEditingToken] = reactExports.useState(false);
  const [updateAvailable, setUpdateAvailable] = reactExports.useState(false);
  const [availablePatch, setAvailablePatch] = reactExports.useState();
  const [confirmationOpen, setConfirmationOpen] = reactExports.useState(false);
  const [installing, setInstalling] = reactExports.useState(false);
  const installingRef = reactExports.useRef(false);
  const [installMessage, setInstallMessage] = reactExports.useState("");
  const [downloadProgress, setDownloadProgress] = reactExports.useState();
  const checkingRef = reactExports.useRef(false);
  const manualUpdateRef = reactExports.useRef(false);
  const lastSuccessfulCheckRef = reactExports.useRef(0);
  const onNoticeRef = reactExports.useRef(onNotice);
  const onDialogOpenChangeRef = reactExports.useRef(onDialogOpenChange);
  onNoticeRef.current = onNotice;
  onDialogOpenChangeRef.current = onDialogOpenChange;
  reactExports.useEffect(() => window.desktop.onEvent((event) => {
    if (event.type !== "app-patch" || !["downloading", "ready", "applying", "error"].includes(event.status)) return;
    setInstallMessage(event.message);
    if (event.status === "downloading") {
      setDownloadProgress(typeof event.progress === "number" ? Math.min(100, Math.max(0, event.progress)) : 0);
    } else if (event.status === "ready" || event.status === "applying") {
      setDownloadProgress(100);
    } else {
      setDownloadProgress(void 0);
      setInstalling(false);
    }
  }), []);
  const closeConfirmation = () => {
    if (installing) return;
    setConfirmationOpen(false);
    setAvailablePatch(void 0);
    setInstallMessage("");
    setDownloadProgress(void 0);
    onDialogOpenChange(false);
  };
  const check = reactExports.useCallback(async (automatic = false) => {
    if (installingRef.current) return;
    if (!automatic && !manualUpdateRef.current) {
      manualUpdateRef.current = true;
      setCheckDialog(true);
      onDialogOpenChangeRef.current(true);
      void window.desktop.getPatchGithubSettings().then(setGithub).catch(() => {});
    }
    if (checkingRef.current) return;
    checkingRef.current = true;
    setChecking(true);
    setCheckResult("正在连接补丁服务器…");
    try {
      const result = await window.desktop.checkAppPatch();
      if (!result.checkFailed) lastSuccessfulCheckRef.current = Date.now();
      const manual = manualUpdateRef.current;
      manualUpdateRef.current = false;
      setCheckResult(result.message);
      if (result.available && result.patch) {
        setUpdateAvailable(true);
        if (manual) {
          setAvailablePatch(result.patch);
          setCheckDialog(false);
          setConfirmationOpen(true);
          onDialogOpenChangeRef.current(true);
          void install(result.patch);
        }
      } else if (!result.checkFailed) {
        setUpdateAvailable(false);
      }
    } catch (error) {
      if (manualUpdateRef.current) {
        setCheckResult(error instanceof Error ? error.message : String(error));
      }
    } finally {
      manualUpdateRef.current = false;
      checkingRef.current = false;
      setChecking(false);
    }
  }, []);
  reactExports.useEffect(() => {
    const checkWhenVisible = () => {
      if (document.visibilityState === "visible" && navigator.onLine) void check(true);
    };
    let intervalTimer;
    const setVisibleSchedule = () => {
      window.clearInterval(intervalTimer);
      if (document.visibilityState === "visible") {
        intervalTimer = window.setInterval(checkWhenVisible, 5 * 60 * 1e3);
      }
    };
    const handleVisibility = () => {
      setVisibleSchedule();
      if (Date.now() - lastSuccessfulCheckRef.current >= 60 * 1e3) checkWhenVisible();
    };
    const startupTimer = window.setTimeout(() => {
      if (!lastSuccessfulCheckRef.current) checkWhenVisible();
    }, 10 * 1e3);
    setVisibleSchedule();
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("online", checkWhenVisible);
    return () => {
      window.clearTimeout(startupTimer);
      window.clearInterval(intervalTimer);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("online", checkWhenVisible);
    };
  }, [check]);
  const closeCheckDialog = () => {
    manualUpdateRef.current = false;
    setCheckDialog(false);
    setTokenInput("");
    setEditingToken(false);
    onDialogOpenChangeRef.current(false);
  };
  const connectGithub = async (event) => {
    event.preventDefault();
    if (savingToken || !tokenInput.trim()) return;
    setSavingToken(true);
    setCheckResult("正在验证仓库读取权限…");
    try {
      setGithub(await window.desktop.savePatchGithubToken(tokenInput));
      setTokenInput("");
      setEditingToken(false);
      await check(false);
    } catch (error) {
      setCheckResult((error instanceof Error ? error.message : String(error)).replace(/^Error invoking remote method '[^']+': Error: /, ""));
    } finally {
      setSavingToken(false);
    }
  };
  const install = async (patch = availablePatch) => {
    if (installingRef.current || !patch) return;
    installingRef.current = true;
    setInstalling(true);
    setDownloadProgress(0);
    setInstallMessage("正在下载在线补丁…");
    try {
      const downloaded = await window.desktop.downloadAppPatch();
      if (!downloaded.ready || downloaded.patch?.patchId !== patch.patchId) {
        installingRef.current = false;
        setInstallMessage(downloaded.ready ? "更新源已变化，请重新检查。" : downloaded.message);
        setDownloadProgress(void 0);
        setInstalling(false);
        return;
      }
      setDownloadProgress(100);
      setInstallMessage("补丁验证通过，正在启动安装助手…");
      const applied = await window.desktop.applyAppPatch();
      if (!applied.scheduled) {
        installingRef.current = false;
        setInstallMessage(applied.message);
        setDownloadProgress(void 0);
        setInstalling(false);
      }
    } catch (error) {
      const message = `安装在线补丁失败：${error instanceof Error ? error.message : String(error)}`;
      installingRef.current = false;
      setInstallMessage(message);
      setDownloadProgress(void 0);
      setInstalling(false);
    }
  };
  const patchSize = availablePatch ? availablePatch.downloadSize < 1024 * 1024 ? `${Math.max(1, Math.ceil(availablePatch.downloadSize / 1024))} 千字节` : `${(availablePatch.downloadSize / (1024 * 1024)).toFixed(1)} 兆字节` : "";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    buttonHost && reactDomExports.createPortal(
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          className: "platform-button update-rail-button",
          type: "button",
          title: installing ? "更新中…" : checking ? "检查中…" : updateAvailable ? "检查更新 · 有新版本" : "检查更新",
          "aria-label": "检查更新",
          "aria-haspopup": "dialog",
          "aria-description": updateAvailable ? "有新版本可安装" : undefined,
          disabled: installing,
          "aria-busy": checking || installing,
          onClick: () => void check(false),
          children: [
            jsxRuntimeExports.jsx(RotateCw,{size:19,className:checking || installing ? "update-rail-spinning" : undefined,"aria-hidden":true}),
            updateAvailable && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "update-available-dot", "aria-hidden": "true" })
          ]
        }
      ),
      buttonHost
    ),
    checkDialog && jsxRuntimeExports.jsx(Modal, { title: "检查更新", onClose: savingToken ? () => {} : closeCheckDialog,
      children: jsxRuntimeExports.jsxs("div", { className: "form-stack", children: [
        jsxRuntimeExports.jsxs("div", { className: "patch-summary", children: [
          github?.version && jsxRuntimeExports.jsxs("span", { children: ["当前版本 ", jsxRuntimeExports.jsx("b", { children: github.version })] }),
        ] }),
        jsxRuntimeExports.jsx("p", { role: "status", "aria-live": "polite", children: programNoticeChinese(checkResult,"暂时无法检查更新，请重试。") }),
        github?.repository && (!github.hasToken || editingToken) && jsxRuntimeExports.jsxs("form", { className: "form-stack", onSubmit: connectGithub, children: [
          jsxRuntimeExports.jsxs("label", { children: ["GitHub 只读令牌", jsxRuntimeExports.jsx("input", { type: "password", autoComplete: "off", spellCheck: false, maxLength: 251, value: tokenInput, disabled: savingToken, onChange: event => setTokenInput(event.target.value) })] }),
          jsxRuntimeExports.jsx("small", { children: "使用仅授权此仓库且具有 Contents 只读权限的细粒度令牌。" }),
          jsxRuntimeExports.jsx("button", { className: "primary-button", type: "submit", disabled: !tokenInput.trim() || savingToken || checking, children: savingToken ? "验证中…" : "验证并保存" })
        ] }),
        jsxRuntimeExports.jsxs("div", { className: "modal-actions", children: [
          github?.hasToken && !editingToken && jsxRuntimeExports.jsx("button", { type: "button", className: "ghost-button", onClick: () => setEditingToken(true), children: "更换令牌" }),
          jsxRuntimeExports.jsx("button", { type: "button", className: "ghost-button", disabled: checking || savingToken, onClick: () => void check(false), children: "重新检查" }),
          jsxRuntimeExports.jsx("button", { type: "button", className: "ghost-button", disabled: savingToken, onClick: closeCheckDialog, children: "关闭" })
        ] })
      ] })
    }),
    availablePatch && confirmationOpen && /* @__PURE__ */ jsxRuntimeExports.jsx(Modal, { title: installing ? "正在安装更新" : "发现在线补丁", onClose: closeConfirmation, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-stack", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "confirm-copy", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "发现新补丁" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: installing ? "正在下载并验证补丁。校验通过后，程序会自动安装并重启。" : "安装前会验证补丁签名和文件完整性，安装后自动重启。" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "patch-summary", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "目标版本 ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: availablePatch.targetVersion })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "补丁大小 ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: patchSize })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          "发布时间 ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: new Date(availablePatch.publishedAt).toLocaleString() })
        ] })
      ] }),
      availablePatch.description && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "help-card", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "更新说明" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: availablePatch.description })
      ] }) }),
      installMessage && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "patch-install-status", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "patch-install-copy", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: installMessage }),
          downloadProgress !== void 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("b", { children: [
            Math.round(downloadProgress),
            "%"
          ] })
        ] }),
        downloadProgress !== void 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "patch-progress-track", role: "progressbar", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(downloadProgress), children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { style: { width: `${downloadProgress}%` } }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "modal-actions", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "ghost-button", type: "button", disabled: installing, onClick: closeConfirmation, children: "取消" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "primary-button", type: "button", disabled: installing, onClick: () => void install(), children: installing ? "正在更新…" : installMessage ? "重试更新" : "确认更新" })
      ] })
    ] }) })
  ] });
}
const webPlatforms = /* @__PURE__ */ new Set(["whatsapp", "telegram", "googlevoice", "zoom", "googlechat", "teams"]);
const signalDesktopSupported = window.desktop.platform === "win32";
const translationPreferencePlatforms = /* @__PURE__ */ new Set(["signal", "whatsapp", "telegram", "zoom", "googlevoice", "googlechat", "teams"]);
const translationTogglePlatforms = /* @__PURE__ */ new Set(["signal", "whatsapp", "telegram", "zoom", "googlevoice", "googlechat", "teams"]);
const translationColors = [
  { label: "红", value: "#ff4d4f" },
  { label: "橙", value: "#fa8c16" },
  { label: "黄", value: "#d8ff00" },
  { label: "绿", value: "#22c55e" },
  { label: "青", value: "#06b6d4" },
  { label: "蓝", value: "#3b82f6" },
  { label: "紫", value: "#a855f7" }
];
function SortableItem({ id, children }) {
  const { listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return jsxRuntimeExports.jsx("div", { ref:setNodeRef, style:{transform:CSS.Transform.toString(transform),transition,opacity:isDragging?0.55:1}, ...listeners, children });
}
function readWorkspaceUiPreference(key, accepts, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem("bi-talks.workspace-ui." + key) || "null");
    if (accepts(value)) return value;
  } catch {}
  return fallback;
}
function saveWorkspaceUiPreference(key, value) {
  try {
    const storageKey = "bi-talks.workspace-ui." + key;
    if (value === undefined) localStorage.removeItem(storageKey);
    else localStorage.setItem(storageKey, JSON.stringify(value));
  } catch {}
}

function focusWorkspaceElement(element) {
  if (element?.isConnected && element.getClientRects().length &&
      !element.closest('[inert],[aria-hidden="true"]') && getComputedStyle(element).visibility !== "hidden") {
    element.focus({ preventScroll: true });
  }
}

function useWorkspaceUiContinuity(mainPanels, accountPanel, platform, accountId, utility) {
  const previous = reactExports.useRef(null);
  reactExports.useLayoutEffect(() => {
    const shell = mainPanels.current;
    if (!shell || !platform) return;
    const old = previous.current;
    previous.current = { platform, utility };
    const root = shell.querySelector(".utility-workspace");
    if (root && old?.utility !== utility) {
      const key = "scroll.utility." + utility;
      root.scrollTop = readWorkspaceUiPreference(key, value => Number.isFinite(value) && value >= 0, 0);
      if (!document.querySelector('.modal[aria-modal="true"]')) focusWorkspaceElement(root.querySelector("h2"));
    } else if (old?.utility && !utility && document.activeElement === document.body) {
      focusWorkspaceElement(shell.querySelector('.platform-rail [aria-pressed="true"]'));
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || (!old && !utility)) return;
    const target = root?.firstElementChild || shell.querySelector(".workspace :is(.conversation-empty,.web-loading,.signal-startup-card)");
    if (!target) return;
    const direction = old?.utility && !utility ? -1 : 1;
    const animation = target.animate([
      { opacity: .74, transform: "translateX(" + 11 * direction + "px)" },
      { opacity: 1, transform: "translateX(" + -1.4 * direction + "px)", offset: .76 },
      { opacity: 1, transform: "translateX(0)" }
    ], { duration: 220, easing: "cubic-bezier(.2,.65,.32,1)" });
    return () => animation.cancel();
  }, [platform, accountId, utility]);

  reactExports.useLayoutEffect(() => {
    const list = accountPanel.current?.querySelector(".account-list");
    if (!platform || utility || !list) return;
    const key = "scroll.accounts." + platform;
    list.scrollTop = readWorkspaceUiPreference(key, value => Number.isFinite(value) && value >= 0, 0);
    // Remember actual scroll changes, including the last move before a refresh.
    const listener = () => saveWorkspaceUiPreference(key, list.scrollTop);
    list.addEventListener("scroll", listener, { passive: true });
    return () => list.removeEventListener("scroll", listener);
  }, [platform, utility]);
}

function Modal({ title, children, onClose }) {
  const id = reactExports.useId();
  const panel = reactExports.useRef(null);
  const close = reactExports.useRef(onClose);
  const opener = reactExports.useRef(document.activeElement);
  close.current = onClose;
  reactExports.useLayoutEffect(() => {
    const dialog = panel.current;
    const focusable = () => Array.from(dialog.querySelectorAll('button,input,select,textarea,a[href],summary,[tabindex]')).filter(element =>
      element.tabIndex >= 0 && !element.matches(':disabled,[aria-disabled="true"]') && element.getClientRects().length &&
      !element.closest('[inert],[aria-hidden="true"]') && getComputedStyle(element).visibility !== 'hidden');
    const top = () => Array.from(document.querySelectorAll('.modal-backdrop .modal')).filter(element => element.getClientRects().length).at(-1);
    const focus = focusWorkspaceElement;
    const initial = () => {
      const targets = focusable();
      return targets.find(element => element.matches('[data-ui-initial-focus]')) ||
        targets.find(element => element.matches('.modal-actions .ghost-button')) || targets[0] || dialog;
    };
    if (!dialog.contains(document.activeElement)) focus(initial());
    const containFocus = event => {
      if (top() === dialog && !dialog.contains(event.target) && document.hasFocus()) focus(initial());
    };
    function handleKeys(event) {
      if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || top() !== dialog) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        if (!event.repeat) close.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const targets = focusable();
      const current = document.activeElement;
      if (!targets.length || !targets.includes(current) ||
          (event.shiftKey ? current === targets[0] : current === targets.at(-1))) {
        event.preventDefault();
        focus((event.shiftKey ? targets.at(-1) : targets[0]) || dialog);
      }
    }
    document.addEventListener('keydown', handleKeys);
    document.addEventListener('focusin', containFocus);
    return () => {
      document.removeEventListener('keydown', handleKeys);
      document.removeEventListener('focusin', containFocus);
      const wasFocused = dialog.contains(document.activeElement) || document.activeElement === document.body;
      if (wasFocused) requestAnimationFrame(() => {
        const destination = top();
        const current = document.activeElement;
        if (current && current !== document.body && current !== dialog && !dialog.contains(current)) {
          if (!destination || destination.contains(current)) return;
        }
        const original = opener.current;
        if (original?.isConnected && (!destination || destination.contains(original)) && original.getClientRects().length &&
            getComputedStyle(original).visibility !== 'hidden') {
          focus(original);
        } else if (destination) {
          focus(destination);
        } else {
          focus(document.querySelector('.utility-workspace h2[tabindex],.platform-rail [aria-pressed="true"]'));
        }
      });
    };
  }, []);
  return jsxRuntimeExports.jsx("div", { className: "modal-backdrop", onMouseDown: onClose, children: jsxRuntimeExports.jsxs("div",
    { ref:panel, className:"modal", role:"dialog", "aria-modal":true, "aria-labelledby":id, tabIndex:-1,
      onMouseDown:event=>event.stopPropagation(), children:[
        jsxRuntimeExports.jsxs("div", { className:"modal-title",children:[
          jsxRuntimeExports.jsx("h2", {id,children:title}),
          jsxRuntimeExports.jsx("button", {type:"button",className:"icon-button",onClick:onClose,"aria-label":"关闭",
            children:jsxRuntimeExports.jsx(X,{size:18})})
        ]}),
        children
      ] }) });
}
function conversationTitle(id) {
  if (!id || id === "default") return "新会话";
  return id;
}
function unreadLabel(count) {
  return count > 99 ? "99+" : String(count);
}
function signalStartupPhase(status) {
  if (/^正在重试启动/.test(status || "")) return "正在重试";
  if (/^正在启动/.test(status || "")) return "启动中";
  return "";
}
function programNoticeChinese(value,fallback="操作未完成，请重试。"){
  if(typeof value!=="string" || !value.trim())return value;
  let message=value.trim()
    .replace(/^Error invoking remote method '[^']+':\s*/i,"")
    .replace(/^(?:(?:Error|TypeError|RangeError|DOMException):\s*)+/i,"");
  const diagnostic=(text,otherwise)=>{
    if(/ERR_(?:PROXY_CONNECTION_FAILED|TUNNEL_CONNECTION_FAILED|NO_SUPPORTED_PROXIES)|proxy authentication|HTTP 407/i.test(text))return "代理连接失败，请检查代理设置。";
    if(/timed out|timeout|ETIMEDOUT|ERR_TIMED_OUT/i.test(text))return "操作超时，请稍后重试。";
    if(/network error|failed to fetch|ERR_(?:INTERNET_DISCONNECTED|NAME_NOT_RESOLVED|CONNECTION_[A-Z_]+)|ECONN(?:RESET|REFUSED)|ENOTFOUND/i.test(text))return "网络连接失败，请检查网络后重试。";
    if(/EACCES|EPERM|permission denied|access (?:is )?denied/i.test(text))return "没有足够权限完成操作。";
    if(/ENOSPC|disk (?:is )?full|no space left/i.test(text))return "磁盘空间不足。";
    if(/ENOENT|file not found|no such file/i.test(text))return "找不到所需文件。";
    if(/Patch.*(?:signature|verification|signed)|Signed patch payload|Unsupported patch signature/i.test(text))return "更新补丁校验失败。";
    if(/DeepL.*(?:quota|limit)|quota exceeded|HTTP 456/i.test(text))return "DeepL 翻译额度已用完。";
    if(/DeepL.*(?:auth|key)|invalid api key/i.test(text))return "DeepL API 密钥验证失败，请检查设置。";
    if(/Translation unavailable/i.test(text))return "翻译暂不可用。";
    if(/Main window is not available|object has been destroyed|render frame was disposed/i.test(text))return "当前窗口尚未就绪，请重试。";
    if(/^(?:Ready|Connected|Managed Signal process ready|Signal window ready)\.?$/i.test(text))return "已就绪";
    if(/^(?:Closed|Managed Signal closed|Disconnected)\.?$/i.test(text))return "已关闭";
    if(/^Loading(?:\.{1,3}|…)?$/i.test(text))return "正在加载…";
    if(/^Connecting(?:\.{1,3}|…)?$/i.test(text))return "正在连接…";
    if(/^Checking for updates(?:\.{1,3}|…)?$/i.test(text))return "正在检查更新…";
    if(/^(?:No updates?(?: available)?|Up[- ]to[- ]date|Already up to date)\.?$/i.test(text))return "暂无可用更新。";
    if(/^Update (?:check|download|installation) (?:failed|error)/i.test(text))return "更新未完成，请重试。";
    if(/^Update available\b/i.test(text))return "有可用更新。";
    if(/^(?:Update complete|Update installed|Settings saved|Saved successfully)\.?$/i.test(text))
      return /^Update/i.test(text)?"更新已完成。":"设置已保存。";
    return otherwise;
  };
  if(!/\p{Script=Han}/u.test(message))return diagnostic(message,fallback);
  // Localize raw diagnostics appended to an otherwise Chinese message.
  const suffix=message.match(/^(.*?[\p{Script=Han}][^：:\n]*[：:]\s*)([A-Za-z][^\p{Script=Han}]+)$/u);
  if(suffix){
    const localized=diagnostic(suffix[2],null);
    if(localized)return suffix[1]+localized;
    if(/失败|错误|异常|无法|未能/.test(suffix[1]))return suffix[1]+"请重试。";
  }
  return message;
}

function accountCardStatus(value) {
  const status = value.trim();
  return /^(?:ready|.+(?:\swindow)?\sready)$/i.test(status) ? void 0 : status.replace(/^Managed Signal closed$/i, "Signal 已关闭");
}
function setAccountUnread(prev, accountId, count) {
  const nextCount = Math.max(0, Math.min(999, Math.round(count)));
  if (nextCount <= 0) {
    if (!prev[accountId]) return prev;
    const next = { ...prev };
    delete next[accountId];
    return next;
  }
  if (prev[accountId] === nextCount) return prev;
  return { ...prev, [accountId]: nextCount };
}
function incrementAccountUnread(prev, accountId) {
  return setAccountUnread(prev, accountId, (prev[accountId] || 0) + 1);
}
function applyExternalUnread(prev, accountId, count) {
  const nextCount = Math.max(0, Math.min(999, Math.round(count)));
  if (nextCount <= 0) return setAccountUnread(prev, accountId, 0);
  return setAccountUnread(prev, accountId, nextCount);
}
function summarizeConversations(messages, accountId, draftId = "") {
  if (!accountId) return [];
  const byId = /* @__PURE__ */ new Map();
  for (const message of messages) {
    if (message.accountId !== accountId) continue;
    const current = byId.get(message.conversationId);
    if (current && current.timestamp > message.timestamp) continue;
    byId.set(message.conversationId, {
      id: message.conversationId,
      title: conversationTitle(message.conversationId),
      lastText: message.translatedText || message.originalText || "附件",
      timestamp: message.timestamp
    });
  }
  const typed = draftId.trim();
  if (typed && !byId.has(typed)) {
    byId.set(typed, {
      id: typed,
      title: conversationTitle(typed),
      lastText: "可以发送",
      timestamp: 0
    });
  }
  return [...byId.values()].sort((a, b) => b.timestamp - a.timestamp || a.title.localeCompare(b.title));
}
function WallpaperIcon() {
  return jsxRuntimeExports.jsxs("svg",{width:20,height:20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.6,"aria-hidden":true,children:[
    jsxRuntimeExports.jsx("rect",{x:3,y:4,width:18,height:16,rx:3}),
    jsxRuntimeExports.jsx("circle",{cx:9,cy:9,r:1.6}),
    jsxRuntimeExports.jsx("path",{d:"m4 17 5-4 3 2 4-5 4 5"})
  ]});
}
function WallpaperPreviewScene({scene,platform}) {
  const column={signal:23,whatsapp:30,telegram:33,zoom:24,teams:28,googlevoice:32,googlechat:25}[platform]??27;
  const chat=scene==="chat";
  return jsxRuntimeExports.jsxs("div",{className:"wallpaper-preview-scene","aria-hidden":true,
    style:{"--wallpaper-preview-column":column+"%"},children:[
    jsxRuntimeExports.jsx("div",{className:"wallpaper-preview-contacts",children:["联系人 A","联系人 B"].map((label,index)=>
      jsxRuntimeExports.jsx("span",{className:"wallpaper-preview-contact"+(chat && index===0?" selected":""),children:label},label)
    )}),
    jsxRuntimeExports.jsx("div",{className:"wallpaper-preview-content",children:chat?[
      jsxRuntimeExports.jsx("span",{className:"wallpaper-preview-bubble",children:"收到的消息"},"incoming"),
      jsxRuntimeExports.jsx("span",{className:"wallpaper-preview-bubble sent",children:"发出的消息"},"outgoing")
    ]:jsxRuntimeExports.jsx("span",{className:"wallpaper-preview-placeholder",children:"选择联系人"})})
  ]});
}

function useFeedbackInbox(enabled, open) {
  const {useState,useEffect,useRef}=reactExports;
  const [identity,setIdentity]=useState(null);
  const [snapshot,setSnapshot]=useState(null);
  const [connection,setConnection]=useState("");
  const [unread,setUnread]=useState({count:0,first:null,last:null,latest:0});
  const [windowsEnabled,setWindowsEnabled]=useState(false);
  const [retry,setRetry]=useState(0);
  const settings=useRef(null);
  const unreadRef=useRef(unread);
  const opened=useRef(open);
  opened.current=open;

  function persist() {
    const state=settings.current;
    if (!state) return;
    try { localStorage.setItem(state.key,JSON.stringify({read:state.read,observed:state.observed,windows:state.windows})); }
    catch { /* The current session still tracks unread messages when storage is unavailable. */ }
  }

  function updateUnread(next) {
    unreadRef.current=next;
    setUnread(current=>current.count===next.count && current.first===next.first && current.last===next.last && current.latest===next.latest?current:next);
  }

  function markRead(id) {
    const state=settings.current, current=unreadRef.current;
    if (!state || !Number.isSafeInteger(id) || id<=(state.read ?? 0)) return;
    state.read=id;
    state.observed=Math.max(state.observed,id);
    persist();
    void window.desktop.feedback("watch-cursor",{cursor:id}).catch(()=>{});
    if (!current.last || current.last<=id) {
      updateUnread({count:0,first:null,last:null,latest:Math.max(current.latest,id)});
      void window.desktop.feedback("notice-clear").catch(()=>{});
    }
  }

  function setWindows(value) {
    if (!settings.current) return;
    settings.current.windows=value;
    setWindowsEnabled(value);
    persist();
    if (!value) void window.desktop.feedback("notice-clear").catch(()=>{});
  }

  useEffect(()=>{
    if (!enabled) return;
    let alive=true;
    window.desktop.feedback("status").then(result=>{
      if (alive) setIdentity(result);
    }).catch(()=>{if(alive)setConnection("无法加载反馈设置。");});
    return ()=>{alive=false;};
  },[enabled]);

  useEffect(()=>{
    if (open) {
      void window.desktop.feedback("notice-clear").catch(()=>{});
      const state=settings.current;
      if(state && unreadRef.current.last>state.observed){ state.observed=unreadRef.current.last; persist(); }
    }
  },[open]);

  useEffect(()=>{
    setSnapshot(null);
    updateUnread({count:0,first:null,last:null,latest:0});
    settings.current=null;
    if (!enabled || !identity?.nickname) {setWindowsEnabled(false);return;}
    const key="bi-feedback-inbox:"+JSON.stringify([identity.channelKey || "feedback",identity.nickname]);
    let saved;
    try { saved=JSON.parse(localStorage.getItem(key)); } catch { /* A new identity starts at the newest message. */ }
    const state={key,read:Number.isSafeInteger(saved?.read)&&saved.read>=0?saved.read:null,
      observed:Number.isSafeInteger(saved?.observed)&&saved.observed>=0?saved.observed:0,windows:saved?.windows===true};
    settings.current=state;
    setWindowsEnabled(state.windows);
    let alive=true;
    setConnection("正在连接…");
    const unsubscribe=window.desktop.onEvent(event=>{
        if (!alive || event.type!=="feedback-inbox-update") return;
        const {result,requested}=event;
        if (result.identityExpired) {
          setIdentity({configured:true});
          setConnection("反馈身份已失效，请重新设置用户名。");
          return;
        }
        if (result.error) {setConnection("连接已断开，正在重试");return;}
        if (Array.isArray(result.messages)) setSnapshot(result);
        if (Number.isSafeInteger(result.latestSequence) && (state.read ?? 0)===requested) {
          if (state.read===null) {
            state.read=result.latestSequence;
            state.observed=result.latestSequence;
            persist();
            void window.desktop.feedback("watch-cursor",{cursor:state.read}).catch(()=>{});
            updateUnread({count:0,first:null,last:null,latest:result.latestSequence});
          } else {
            const next={count:result.unreadCount,first:result.firstUnreadId,last:result.lastUnreadSequence,latest:result.latestSequence};
            const previousCount=unreadRef.current.count;
            updateUnread(next);
            if (opened.current && next.last>state.observed) { state.observed=next.last; persist(); }
            if (!opened.current && next.count && next.last>state.observed) {
              state.observed=next.last;
              persist();
              void window.desktop.feedback("notify",{count:next.count,windows:state.windows}).catch(()=>{});
            }
            if (previousCount && !next.count) void window.desktop.feedback("notice-clear").catch(()=>{});
          }
        }
        setConnection("已连接");
    });
    window.desktop.feedback("watch",{cursor:state.read ?? 0}).catch(()=>{
      if(alive)setConnection("连接已断开，正在重试");
    });
    return ()=>{alive=false;unsubscribe();void window.desktop.feedback("watch-stop").catch(()=>{});};
  },[enabled,identity?.nickname,identity?.channelKey,retry]);

  return {identity,setIdentity,snapshot,connection,unread,markRead,windowsEnabled,setWindows,
    reconnect:()=>setRetry(value=>value+1)};
}


function FeedbackIcon() {
  return jsxRuntimeExports.jsx("svg", { viewBox: "0 0 24 24", width: 20, height: 20, fill: "none", stroke: "currentColor",
    strokeWidth: 1.65, "aria-hidden": true, children: jsxRuntimeExports.jsx("path", {
      d: "M6 4.5h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-5 3v-3H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM8 9h8m-8 3h5",
      strokeLinecap: "round", strokeLinejoin: "round"
    })
  });
}

function FeedbackLobby({ open, onClose, inbox, jumpRequest }) {
  const { useState, useEffect, useRef } = reactExports;
  const {identity,setIdentity,snapshot,connection,unread}=inbox;
  const [nickname, setNickname] = useState("");
  const [messages, setMessages] = useState([]);
  const [hasOlder, setHasOlder] = useState(false);
  const [text, setText] = useState("");
  const [reply, setReply] = useState(null);
  const [recallPrompt, setRecallPrompt] = useState(null);
  const [attachment, setAttachment] = useState(null);
  const [screenshots, setScreenshots] = useState({});
  const [imagePreview, setImagePreview] = useState(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState("");
  const fileInput = useRef(null);
  const preview = useRef(null);
  const feed = useRef(null);
  const timeline = useRef([]);
  const ownRecalls = useRef(new Set());
  const historyBusy = useRef(false);
  const composer = useRef(null);
  const redactStart = useRef(null);
  const submission = useRef(null);
  const opened = useRef(false);
  const actionInProgress = useRef(false);
  const preserveScroll = useRef(null);
  const lastJump = useRef(null);
  const jumping = useRef(null);

  function nearBottom() {
    const list=feed.current;
    return !list || list.scrollHeight-list.scrollTop-list.clientHeight < 72;
  }

  function markVisibleRead() {
    if (open && opened.current && !imagePreview && document.hasFocus() && nearBottom() &&
        (!jumpRequest || lastJump.current===jumpRequest)) inbox.markRead(timeline.current.at(-1)?.delivery);
  }

  function updateTimeline(items, more, position) {
    const list=feed.current;
    if (list && position==="keep") {
      const top=list.getBoundingClientRect().top;
      const anchor=Array.from(list.querySelectorAll('[id^="feedback-message-"]')).find(node=>node.getBoundingClientRect().bottom>top);
      preserveScroll.current={id:anchor?.id,offset:anchor?anchor.getBoundingClientRect().top-top:0,top:list.scrollTop};
    } else {
      preserveScroll.current={position};
    }
    const current=ownRecalls.current.size?items.map(item=>ownRecalls.current.has(item.id)
      ? {...item,body:"",recalled:true,hasImage:false,reply:null,status:null}
      : ownRecalls.current.has(item.reply) ? {...item,replyNickname:null,replyBody:null,replyHasImage:false} : item):items;
    timeline.current=current;
    setMessages(current);
    setHasOlder(more);
  }

  async function operate(action, data) {
    const result = await window.desktop.feedback(action, data);
    if (result.identityExpired) {
      setIdentity({ configured: true });
      updateTimeline([],false,"bottom");
      setScreenshots({});
      throw Error("反馈身份已失效，请重新设置昵称。");
    }
    if (result.error) throw Error(result.error);
    return result;
  }

  useEffect(() => {
    if (!open) {
      opened.current=false; jumping.current=null; lastJump.current=null;
      setRecallPrompt(null); setImagePreview(null);
    } else setStatus("");
  }, [open]);

  useEffect(() => {
    if (!identity?.nickname) { updateTimeline([],false,"bottom"); setScreenshots({}); return; }
    if (!open || !snapshot?.messages) return;
    let active=true,timer;
    async function renderSnapshot() {
      if (historyBusy.current) {timer=setTimeout(renderSnapshot,100);return;}
      historyBusy.current=true;
      try {
        const oldest=timeline.current[0]?.delivery;
        let items=snapshot.messages, more=snapshot.hasOlder;
        while (active && more && items.length && oldest && items[0].delivery>oldest) {
          const page=await operate("list",{before:items[0].id});
          const preceding=page.messages.filter(message=>message.delivery>=oldest);
          more=page.hasOlder || preceding.length<page.messages.length;
          items=[...preceding,...items];
          if (!preceding.length || preceding.length<page.messages.length) break;
        }
        if (!active) return;
        const pending=Boolean(jumpRequest && lastJump.current!==jumpRequest);
        const follow=!pending && (!opened.current || nearBottom());
        updateTimeline(items,more,follow?"bottom":"keep");
        const currentIds=new Set(items.map(message=>message.id));
        const visibleAttachments=new Set(items.filter(message=>message.hasImage && !message.recalled).map(message=>message.id));
        setReply(current=>current && (!currentIds.has(current.id) || items.some(item=>item.id===current.id && item.recalled))?null:current);
        setImagePreview(current=>current && !visibleAttachments.has(current.id)?null:current);
        setScreenshots(current=>Object.fromEntries(Object.entries(current).filter(([id])=>visibleAttachments.has(Number(id)))));
        opened.current=true;
      } catch (error) {
        if (active) {setStatus(error.message);timer=setTimeout(renderSnapshot,3000);}
      } finally {historyBusy.current=false;}
    }
    void renderSnapshot();
    return () => { active = false; clearTimeout(timer); };
  }, [open, identity?.nickname, snapshot, jumpRequest]);

  useEffect(()=>{
    if (!open) return;
    const onFocus=()=>markVisibleRead();
    window.addEventListener("focus",onFocus);
    return ()=>window.removeEventListener("focus",onFocus);
  },[open,imagePreview,jumpRequest,inbox.markRead]);

  useEffect(() => {
    if (!open || !attachment || !preview.current) return;
    const canvas = preview.current;
    canvas.width = attachment.width;
    canvas.height = attachment.height;
    canvas.getContext("2d").drawImage(attachment, 0, 0);
  }, [open, attachment]);

  reactExports.useLayoutEffect(()=>{
    const anchor=preserveScroll.current;
    const list=feed.current;
    if (anchor && list) {
      if (anchor.position==="bottom") list.scrollTop=list.scrollHeight;
      else if (anchor.position==="keep" || anchor.top!==undefined) {
        const target=anchor.id && document.getElementById(anchor.id);
        list.scrollTop=target?list.scrollTop+target.getBoundingClientRect().top-list.getBoundingClientRect().top-anchor.offset:anchor.top;
      }
    }
    preserveScroll.current=null;
    if (open && opened.current && messages.length && jumpRequest && lastJump.current!==jumpRequest && jumping.current!==jumpRequest) {
      jumping.current=jumpRequest;
      showQuote(jumpRequest.id,()=>{
        if (jumping.current!==jumpRequest) return;
        lastJump.current=jumpRequest;
        jumping.current=null;
        requestAnimationFrame(markVisibleRead);
      });
    } else markVisibleRead();
  },[messages,open,jumpRequest]);

  async function run(label, operation) {
    if (actionInProgress.current) return;
    actionInProgress.current = true;
    setBusy(label);
    setStatus("");
    try { await operation(); }
    catch (error) { setStatus(error.message); }
    finally { actionInProgress.current = false; setBusy(""); }
  }

  async function attach(file) {
    if (!file || busy) return;
    await run("image", async () => {
      if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 12 * 1024 * 1024)
        throw Error("请选择不超过 12 MB 的 PNG、JPG 或 WebP 截图。");
      const image = await createImageBitmap(file).catch(() => { throw Error("这张截图无法读取。"); });
      try {
        const ratio = Math.min(1, 1600 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * ratio));
        canvas.height = Math.max(1, Math.round(image.height * ratio));
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        setAttachment(canvas);
      } finally { image.close(); }
    });
  }

  function coordinates(event, canvas) {
    const rect = canvas.getBoundingClientRect();
    return [
      Math.max(0, Math.min(canvas.width, (event.clientX - rect.left) * canvas.width / rect.width)),
      Math.max(0, Math.min(canvas.height, (event.clientY - rect.top) * canvas.height / rect.height))
    ];
  }

  function redact(event) {
    const start = redactStart.current;
    redactStart.current = null;
    if (!start || start.id !== event.pointerId || !attachment) return;
    const [x, y] = coordinates(event, event.currentTarget);
    if (Math.abs(x - start.x) < 2 || Math.abs(y - start.y) < 2) return;
    const next = document.createElement("canvas");
    next.width = attachment.width;
    next.height = attachment.height;
    const context = next.getContext("2d");
    context.drawImage(attachment, 0, 0);
    context.fillStyle = "#000";
    const left = Math.floor(Math.min(x, start.x)), top = Math.floor(Math.min(y, start.y));
    context.fillRect(left, top, Math.ceil(Math.max(x, start.x)) - left, Math.ceil(Math.max(y, start.y)) - top);
    setAttachment(next);
    setStatus("已遮盖选中的区域。");
  }

  async function sendMessage(event) {
    event.preventDefault();
    if (!text.trim() && !attachment) return;
    await run("send", async () => {
      const draft = submission.current;
      const same = draft && draft.text === text && draft.reply === reply?.id && draft.attachment === attachment;
      const nonce = same ? draft.nonce : crypto.randomUUID();
      submission.current = { text, reply: reply?.id, attachment, nonce };
      let image;
      if (attachment) {
        let canvas = attachment;
        image = canvas.toDataURL("image/png");
        while (image.length > 1398100 && Math.max(canvas.width, canvas.height) > 128) {
          const resized = document.createElement("canvas");
          resized.width = Math.max(1, Math.floor(canvas.width * .75));
          resized.height = Math.max(1, Math.floor(canvas.height * .75));
          resized.getContext("2d").drawImage(canvas, 0, 0, resized.width, resized.height);
          canvas = resized;
          image = canvas.toDataURL("image/png");
        }
      }
      await operate("send", { text, reply: reply?.id, image, nonce });
      setText(""); setReply(null); setAttachment(null); submission.current = null;
      if (feed.current) feed.current.scrollTop = feed.current.scrollHeight;
      requestAnimationFrame(()=>composer.current?.focus());
    });
  }

  function beginReply(message) {
    setRecallPrompt(null);
    setReply(message);
    composer.current?.focus();
  }

  function showQuote(id,done) {
    function focusOriginal() {
      const target=document.getElementById(`feedback-message-${id}`);
      if (!target) return false;
      target.focus({preventScroll:true});
      target.scrollIntoView({block:"nearest"});
      return true;
    }
    if (focusOriginal()) {done?.();return;}
    void loadHistory(id,focusOriginal,done);
  }

  async function loadHistory(until,focusOriginal,done) {
    if (historyBusy.current || actionInProgress.current) {done?.();return;}
    await run("history",async()=>{
      historyBusy.current=true;
      try {
        let items=timeline.current, more=hasOlder;
        do {
          if (!more || !items.length) break;
          const page=await operate("list",{before:items[0].id});
          if (!page.messages.length) { more=false; break; }
          items=[...page.messages,...items];
          more=page.hasOlder;
        } while (until && !items.some(item=>item.id===until));
        updateTimeline(items,more,"keep");
        if (focusOriginal) requestAnimationFrame(()=>{
          if (!focusOriginal()) setStatus("原消息已不可用。");
          done?.();
        });
      } catch(error) {done?.();throw error;}
      finally { historyBusy.current=false; }
    });
  }

  function openScreenshot(message) {
    const cached=screenshots[message.id];
    if (cached) { setImagePreview({id:message.id,src:cached}); return; }
    void run("view",async()=>{
      const item=await operate("image",{id:message.id});
      if (!timeline.current.some(row=>row.id===message.id && row.hasImage && !row.recalled)) return;
      setScreenshots(value=>({...Object.fromEntries(Object.entries(value).slice(-5)),[message.id]:item.image}));
      setImagePreview({id:message.id,src:item.image});
    });
  }

  function closeScreenshot() {
    const id=imagePreview?.id;
    setImagePreview(null);
    requestAnimationFrame(()=>document.getElementById(`feedback-message-${id}`)?.querySelector('.feedback-image-button')?.focus({preventScroll:true}));
  }

  async function recallMessage(message) {
    await run("recall",async()=>{
      await operate("recall",{id:message.id});
      ownRecalls.current.add(message.id);
      updateTimeline(timeline.current,hasOlder,"keep");
      setReply(current=>current?.id===message.id ? null : current);
      setImagePreview(current=>current?.id===message.id ? null : current);
      setScreenshots(current=>Object.fromEntries(Object.entries(current).filter(([id])=>Number(id)!==message.id)));
      setRecallPrompt(null);
      setStatus("消息已撤回。");
    });
  }

  if (!open) return null;
  const h = jsxRuntimeExports.jsx, hs = jsxRuntimeExports.jsxs;
  const button = (label, onClick, className) => h("button", { type:"button", disabled:!!busy, onClick, className, children:label });
  const summary = (body, image) => body?.trim() || (image ? "[截图]" : "原消息不可用");
  const rows = messages;
  const timeFormat=new Intl.DateTimeFormat("zh-CN",{hour:"2-digit",minute:"2-digit",hour12:false});
  const dayFormat=new Intl.DateTimeFormat("zh-CN",{year:"numeric",month:"long",day:"numeric"});
  const chat = h(Modal, { title:"反馈大厅", onClose, children:hs("section", { className:"feedback-lobby", children:[
    h("p", { className:"feedback-notice", children:"大厅里的文字和截图对所有用户可见。发送前请遮盖个人资料和账号信息。" }),
    !identity && h("p", { className:"feedback-status", role:"status", children:connection || "正在加载反馈设置…" }),
    identity && !identity.configured && h("p", { className:"feedback-status", role:"status", children:"反馈服务暂时无法连接，请稍后重试。" }),
    identity?.configured && !identity.nickname && hs("form", { className:"feedback-join",
      onSubmit:event=>{event.preventDefault(); void run("join", async()=>setIdentity(await operate("join",{nickname})));},
      children:[
        h("label", { htmlFor:"feedback-nickname", children:"大厅用户名" }),
        h("input", { id:"feedback-nickname", "data-ui-initial-focus":true, maxLength:24, value:nickname, placeholder:"输入用户名", disabled:!!busy, onChange:event=>setNickname(event.target.value) }),
        h("button", { type:"submit", disabled:!!busy || !nickname.trim(), children:"进入大厅" })
      ]
    }),
    identity?.nickname && hs("div", { className:"feedback-chat", children:[
      hs("div", { className:"feedback-meta feedback-connection", children:[
        h("strong", { children:identity.nickname }),
        h("span", { className:connection==="已连接"?"is-online":undefined, role:"status", children:connection }),
        connection.startsWith("连接已断开") && button("重连",inbox.reconnect),
        hs("label",{className:"feedback-windows-setting",children:[
          h("input",{type:"checkbox",checked:inbox.windowsEnabled,onChange:event=>inbox.setWindows(event.target.checked)}),"Windows 通知"
        ]})
      ] }),
      hs("div",{className:"feedback-stream",children:[
      hs("div", { ref:feed, className:"feedback-feed", "aria-label":"大厅消息", onScroll:markVisibleRead, children:[
        hasOlder && rows.length > 0 && button(busy==="history"?"正在加载…":"加载更早消息", ()=>loadHistory(),"feedback-history"),
        rows.length===0 && connection==="已连接" && h("p", { className:"feedback-status", children:"还没有消息，可以先发一条反馈。" }),
        ...rows.map((message,index)=>{
          const previous=rows[index-1];
          const date=new Date(message.created);
          const separateDay=!previous || date.toDateString()!==new Date(previous.created).toDateString();
          const own=Boolean(message.mine);
          const grouped=!separateDay && !previous.recalled && previous.nickname===message.nickname && date-previous.created<5*60000;
          const row=message.recalled ? h("p",{className:"feedback-recalled",id:`feedback-message-${message.id}`,tabIndex:-1,
            children:own?"你撤回了一条消息":`${message.nickname} 撤回了一条消息`}) : hs("article", {
          className:["feedback-message",own?"is-own":"",grouped?"is-grouped":""].filter(Boolean).join(" "),
          id:`feedback-message-${message.id}`,tabIndex:-1,"aria-label":own?"你":message.nickname,children:[
          !grouped && !own && h("header",{children:h("strong",{children:message.nickname})}),
          hs("div",{className:"feedback-bubble",children:[
            Boolean(message.reply) && hs(message.replyNickname ? "button" : "div",{
              className:"feedback-quote",type:message.replyNickname?"button":undefined,
              onClick:message.replyNickname?()=>showQuote(message.reply):undefined,children:[
                h("strong",{children:message.replyNickname || "原消息已撤回或移除"}),
                message.replyNickname && h("span",{children:summary(message.replyBody,message.replyHasImage)})
              ]}),
            message.body && h("p", { children:message.body }),
            Boolean(message.hasImage) && h("button",{type:"button",className:"feedback-image-button",disabled:!!busy,
              "aria-label":"放大查看截图",onClick:()=>openScreenshot(message),children:screenshots[message.id]?
                h("img",{src:screenshots[message.id],alt:"反馈截图",loading:"lazy"}):"查看截图"})
          ]}),
          hs("footer", { children:[
            h("time", { dateTime:date.toISOString(),children:timeFormat.format(date) }),
            message.status && h("span", {className:"feedback-message-status",children:message.status}),
            button("回复", ()=>beginReply(message),"feedback-message-action"),
            own && button("撤回", ()=>setRecallPrompt(message.id),"feedback-message-action")
          ] }),
          recallPrompt===message.id && hs("div",{className:"feedback-recall-confirm",role:"group","aria-label":"确认撤回消息",children:[
            h("span",{children:"撤回这条消息？"}),
            button("取消",()=>setRecallPrompt(null)),
            button("确认撤回",()=>recallMessage(message),"feedback-danger")
          ] })
        ] });
          return hs(jsxRuntimeExports.Fragment,{children:[
            separateDay && h("div",{className:"feedback-date",children:dayFormat.format(date)}),row
          ]},message.id);
        })
      ] }),
      unread.count>0 && button(`${unread.count} 条新消息`,()=>showQuote(unread.first),"feedback-latest"),
      ]}),
      hs("form", { className:"feedback-compose", onSubmit:sendMessage, children:[
        reply && hs("div", { className:"feedback-reply-draft", children:[
          hs("div",{className:"feedback-quote",children:[h("strong",{children:"回复 " + reply.nickname}),h("span",{children:summary(reply.body,reply.hasImage)})]}),
          button("取消回复",()=>{setReply(null);composer.current?.focus();})
        ] }),
        attachment && hs("div", { className:"feedback-attachment", children:[
          h("p", { children:"拖动框选要遮盖的区域。" }),
          h("canvas", { ref:preview, "aria-label":"截图预览，拖动以遮盖信息",
            onPointerDown:event=>{
              if (busy || event.button!==0) return;
              const [x,y]=coordinates(event,event.currentTarget);
              event.currentTarget.setPointerCapture(event.pointerId);
              redactStart.current={id:event.pointerId,x,y};
            },
            onPointerCancel:()=>{redactStart.current=null;}, onPointerUp:redact
          }),
          button("移除截图",()=>setAttachment(null))
        ] }),
        h("textarea", { ref:composer,value:text, maxLength:2000, rows:2, disabled:!!busy, "aria-label":"反馈内容", placeholder:"输入消息，或粘贴截图",
          onKeyDown:event=>{
            if(event.key==="Enter" && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode!==229){
              event.preventDefault();
              if(!busy && (text.trim() || attachment)) event.currentTarget.form?.requestSubmit();
            }
          },
          onChange:event=>setText(event.target.value), onPaste:event=>{
            const file=[...event.clipboardData.files].find(item=>item.type.startsWith("image/"));
            if (file) {event.preventDefault();void attach(file);}
          }, onDragOver:event=>{if (event.dataTransfer.types.includes("Files")) event.preventDefault();},
          onDrop:event=>{if(event.dataTransfer.files.length){event.preventDefault();void attach(event.dataTransfer.files[0]);}}
        }),
        hs("div", { className:"feedback-meta feedback-tools", children:[
          h("input", { type:"file", hidden:true, ref:fileInput, accept:"image/png,image/jpeg,image/webp", onChange:event=>{
            const file=event.target.files[0];event.target.value="";void attach(file);
          } }),
          button("添加截图",()=>fileInput.current?.click()),
          h("span",{className:"feedback-key-hint",children:"Enter 发送 · Shift + Enter 换行"}),
          h("button", { type:"submit", disabled:!!busy || (!text.trim() && !attachment), children:busy==="send"?"正在发送…":"发送" })
        ] })
      ] })
    ] }),
    status && h("p", { className:"feedback-status", role:"status", children:status })
  ] }) });
  const viewer=imagePreview && h(Modal,{title:"反馈截图",onClose:closeScreenshot,children:
    h("div",{className:"feedback-image-viewer",children:h("img",{src:imagePreview.src,alt:"反馈截图预览"})})});
  return hs(jsxRuntimeExports.Fragment,{children:[chat,viewer]});
}


function WallpaperSettings({current,onSaved,onClose,platform,accounts}) {
  const [imageDraft,setDraft]=reactExports.useState(current);
  const [previewBlack,setPreviewBlack]=reactExports.useState(false);
  const draft=previewBlack?null:imageDraft;
  const [scene,setScene]=reactExports.useState(()=>readWorkspaceUiPreference("wallpaper.preview", value => ["welcome","chat","image"].includes(value), "welcome"));
  const [issues,setIssues]=reactExports.useState([]);
  reactExports.useEffect(()=>{
    if(!current)return;
    let open=true, timer;
    async function refresh(){
      try{
        if(!gesture.current && !processing.current && !pendingPosition.current){
          const value=await window.desktop.wallpaperHealth();
          if(open && !processing.current)setIssues(previous=>JSON.stringify(previous)===JSON.stringify(value)?previous:value);
        }
      } catch {}
      if(open)timer=setTimeout(refresh,1250);
    }
    void refresh();
    return ()=>{open=false;clearTimeout(timer);};
  },[current]);
  const [mode,setMode]=reactExports.useState("current");
  const [busy,setBusy]=reactExports.useState(false);
  const [error,setError]=reactExports.useState("");
  const [ratio,setRatio]=reactExports.useState(16/9);
  const [imageSize,setImageSize]=reactExports.useState(null);
  const gesture=reactExports.useRef(null);
  const processing=reactExports.useRef(false);
  const positionFrame=reactExports.useRef(0);
  const pendingPosition=reactExports.useRef(null);
  const source=draft?.dataUrl;
  const previewImage=reactExports.useMemo(()=>source?'url("'+source+'")':undefined,[source]);
  function flushPosition(){
    if(positionFrame.current)cancelAnimationFrame(positionFrame.current);
    positionFrame.current=0;
    const position=pendingPosition.current;
    pendingPosition.current=null;
    if(position){
      setDraft(value=>{
        if(!value || Object.entries(position).every(([axis,coordinate])=>value[axis]===coordinate))return value;
        return {...value,...position};
      });
    }
    return position;
  }
  function queuePosition(position){
    pendingPosition.current={...pendingPosition.current,...position};
    if(!positionFrame.current)positionFrame.current=requestAnimationFrame(flushPosition);
  }
  reactExports.useEffect(()=>()=>{if(positionFrame.current)cancelAnimationFrame(positionFrame.current);},[]);
  const ready=!!source && imageSize?.source===source;
  const imageRatio=ready?imageSize.width/imageSize.height:ratio;
  const contain=draft?.fit==="contain";
  const canShiftX=ready && (contain?imageRatio<ratio-.005:imageRatio>ratio+.005);
  const canShiftY=ready && (contain?imageRatio>ratio+.005:imageRatio<ratio-.005);

  reactExports.useLayoutEffect(()=>{
    const workspace=document.getElementById("root");
    const measure=()=>{
      if(workspace.clientHeight>0)setRatio(workspace.clientWidth/workspace.clientHeight);
    };
    const observer=new ResizeObserver(measure);
    observer.observe(workspace);
    measure();
    return ()=>observer.disconnect();
  },[]);

  reactExports.useEffect(()=>{
    if(!source)return;
    const image=new Image();
    image.onload=()=>setImageSize({source,width:image.naturalWidth,height:image.naturalHeight});
    image.src=source;
    return ()=>{image.onload=null;};
  },[source]);

  async function run(operation) {
    if(processing.current)return;
    processing.current=true;
    setBusy(true);
    setError("");
    try { await operation(); }
    catch(error) { setError(programNoticeChinese(error instanceof Error?error.message:String(error),"壁纸操作未完成，请重试。")); }
    finally { processing.current=false;setBusy(false); }
  }
  const save=(kind)=>void run(async()=>{
    const position=flushPosition();
    const value=await window.desktop.saveWallpaper(kind,position?.x??imageDraft?.x,position?.y??imageDraft?.y,imageDraft?.fit);
    onSaved(value);
    onClose();
  });
  function startDrag(event){
    if(busy || !draft || (!canShiftX && !canShiftY) || event.button!==0 || !event.isPrimary)return;
    const {clientWidth:width,clientHeight:height}=event.currentTarget;
    const scale=(draft.fit==="contain"?Math.min:Math.max)(width/imageSize.width,height/imageSize.height);
    const position=flushPosition();
    gesture.current={id:event.pointerId,startX:event.clientX,startY:event.clientY,
      x:position?.x??draft.x,y:position?.y??draft.y,spaceX:width-imageSize.width*scale,spaceY:height-imageSize.height*scale};
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.setAttribute("data-bi-wallpaper-dragging","");
  }
  function drag(event){
    const start=gesture.current;
    if(!start || start.id!==event.pointerId)return;
    const position=(from,delta,space)=>Math.abs(space)<1?from:Math.min(100,Math.max(0,Math.round(from+delta*100/space)));
    queuePosition({x:position(start.x,event.clientX-start.startX,start.spaceX),
      y:position(start.y,event.clientY-start.startY,start.spaceY)});
  }
  function finishDrag(event){
    if(gesture.current?.id!==event.pointerId)return;
    flushPosition();
    gesture.current=null;
    event.currentTarget.removeAttribute("data-bi-wallpaper-dragging");
  }
  const axis=(name,label,enabled)=>jsxRuntimeExports.jsxs("label",{children:[
    label,jsxRuntimeExports.jsx("input",{type:"range",min:0,max:100,value:draft[name],disabled:busy||!enabled,
      onChange:event=>queuePosition({[name]:Number(event.target.value)})})
  ]});
  return jsxRuntimeExports.jsx(Modal,{
    title:"自定义壁纸",onClose:busy?()=>{}:onClose,
    children:jsxRuntimeExports.jsxs("div",{className:"wallpaper-settings",children:[
      jsxRuntimeExports.jsxs("div",{className:"form-stack wallpaper-settings-body",children:[
      draft&&platforms[platform]&&jsxRuntimeExports.jsx("small",{className:"wallpaper-preview-label",children:platforms[platform].name+" 布局预览"}),
      draft&&jsxRuntimeExports.jsx("div",{className:"wallpaper-preview-modes",role:"group","aria-label":"壁纸预览场景",
        children:[["welcome","空白页"],["chat","聊天页"],["image","仅图片"]].map(([key,label])=>jsxRuntimeExports.jsx("button",{
          type:"button",className:"ghost-button","aria-pressed":scene===key,
          onClick:()=>{setScene(key);saveWorkspaceUiPreference("wallpaper.preview",key);},children:label
        },key))
      }),
      jsxRuntimeExports.jsx("div",{className:"wallpaper-preview-frame",children:
        jsxRuntimeExports.jsx("div",{className:"wallpaper-preview"+(canShiftX||canShiftY?" can-position":""),
          role:"img","aria-label":previewBlack?"纯黑背景预览":"按当前窗口比例预览壁纸",
          onPointerDown:startDrag,onPointerMove:drag,onPointerUp:finishDrag,
          onPointerCancel:finishDrag,onLostPointerCapture:finishDrag,
          style:{
            aspectRatio:String(ratio),
            width:"min(100%, "+(ratio*32)+"vh)",
            ...(previewBlack?{background:"#000"}:draft?{backgroundImage:previewImage,backgroundPosition:draft.x+'% '+draft.y+'%',
              backgroundSize:draft.fit==="contain"?"contain":"cover"}:{})
          },
          children:previewBlack?null:draft?(scene==="image"?null:jsxRuntimeExports.jsx(WallpaperPreviewScene,{scene,platform})):jsxRuntimeExports.jsx("span",{children:"选择图片后预览"})
        })
      }),
      jsxRuntimeExports.jsxs("div",{className:"wallpaper-controls",children:[
        jsxRuntimeExports.jsx("button",{type:"button",className:"ghost-button",disabled:busy,onClick:()=>void run(async()=>{
          flushPosition();
          const next=await window.desktop.chooseWallpaper();
          if(next){setDraft(next);setMode("chosen");setPreviewBlack(false);}
        }),children:busy?"处理中…":"选择图片"}),
        draft&&jsxRuntimeExports.jsxs("select",{value:draft.fit||"cover",disabled:busy,"aria-label":"壁纸显示方式",
          onChange:event=>{const fit=event.target.value;flushPosition();setDraft(value=>({...value,fit}));},children:[
            jsxRuntimeExports.jsx("option",{value:"cover",children:"铺满"}),
            jsxRuntimeExports.jsx("option",{value:"contain",children:"完整显示"})
          ]}),
        draft&&jsxRuntimeExports.jsx("button",{type:"button",className:"ghost-button",disabled:busy,
          onClick:()=>queuePosition({x:50,y:50}),children:"居中"})
      ]}),
      draft&&jsxRuntimeExports.jsxs("div",{className:"wallpaper-controls wallpaper-position",children:[
        ...(canShiftX?[axis("x","水平位置",true)]:[]),
        ...(canShiftY?[axis("y","垂直位置",true)]:[])
      ]}),
      error&&jsxRuntimeExports.jsx("p",{className:"form-error",role:"alert",children:error}),
      current&&issues.map(issue=>{
        const account=accounts.find(item=>item.id===issue.accountId)?.label;
        const page={conversation:"聊天页",welcome:"空白页",workspace:"当前页面"}[issue.page];
        const status=issue.pending?"正在重新应用":issue.reason==="restored"?"已恢复":
          issue.reason==="covered"?(issue.checked?"仍有背景遮挡":"页面背景遮挡壁纸"):
          issue.checked?"重新应用后仍未显示":"壁纸未能显示";
        return jsxRuntimeExports.jsxs("div",{className:issue.reason==="restored"?"wallpaper-health-result":"wallpaper-health-row",role:"status",children:[
          jsxRuntimeExports.jsx("span",{children:[issue.label,account,page,status].filter(Boolean).join(" · ")}),
          issue.reason!=="restored"&&jsxRuntimeExports.jsx("button",{type:"button",className:"ghost-button",disabled:busy||issue.pending,
            onClick:()=>void run(async()=>setIssues(await window.desktop.reapplyWallpaper(issue.id))),
            children:"重新应用"
          })
        ]},issue.id);
      }),
      ]}),
      jsxRuntimeExports.jsxs("div",{className:"modal-actions wallpaper-settings-actions",children:[
        current&&jsxRuntimeExports.jsx("button",{type:"button",className:"ghost-button",disabled:busy,
          onClick:()=>{flushPosition();setPreviewBlack(!previewBlack);},children:previewBlack?"返回图片预览":"预览纯黑"}),
        jsxRuntimeExports.jsx("button",{type:"button",className:"ghost-button",disabled:busy,onClick:onClose,children:"取消"}),
        jsxRuntimeExports.jsx("button",{type:"button",className:"primary-button",disabled:busy||(!draft&&!previewBlack),
          onClick:()=>save(previewBlack?"clear":mode),children:previewBlack?"应用纯黑":"应用壁纸"})
      ]})
    ]})
  });
}

function WorkspaceCaption() {
  const [visible,setVisible]=reactExports.useState(false);
  const [title,setTitle]=reactExports.useState(document.title);
  reactExports.useLayoutEffect(()=>{
    const overlay=navigator.windowControlsOverlay;
    if (!overlay) return;
    const sync=()=>{
      const shown=overlay.visible && overlay.getTitlebarAreaRect().height>0;
      document.documentElement.toggleAttribute("data-bi-window-caption",shown);
      setVisible(shown);
    };
    const label=document.querySelector("title");
    const observer=new MutationObserver(()=>setTitle(document.title));
    if(label)observer.observe(label,{subtree:true,childList:true,characterData:true});
    overlay.addEventListener("geometrychange",sync);
    sync();
    return ()=>{
      document.documentElement.removeAttribute("data-bi-window-caption");
      overlay.removeEventListener("geometrychange",sync);
      observer.disconnect();
    };
  },[]);
  if (!visible) return null;
  return jsxRuntimeExports.jsxs("div",{className:"workspace-caption",children:[
    jsxRuntimeExports.jsx("img",{src:"./favicon.png",alt:"",draggable:false}),
    jsxRuntimeExports.jsx("span",{children:title})
  ]});
}

function App() {
  return jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment,{children:[
    jsxRuntimeExports.jsx(WorkspaceCaption,{}),jsxRuntimeExports.jsx(AuthenticatedApp,{})
  ]});
}
function AuthenticatedApp() {
  const [state, setState] = reactExports.useState();
  const [startupError, setStartupError] = reactExports.useState(false);
  const [wallpaper,setWallpaper]=reactExports.useState(null);
  const [feedbackOpen,setFeedbackOpen]=reactExports.useState(false);
  const [feedbackJump,setFeedbackJump]=reactExports.useState(null);
  const feedbackInbox=useFeedbackInbox(Boolean(state),feedbackOpen);
  function openFeedbackLobby() {
    hideSignalForOverlayUi();
    setFeedbackJump(feedbackInbox.unread.first ? {id:feedbackInbox.unread.first} : null);
    setFeedbackOpen(true);
  }
  reactExports.useEffect(()=>window.desktop.onEvent(event=>{
    if (event.type==="feedback-notification-open" && state) openFeedbackLobby();
  }),[Boolean(state),feedbackInbox.unread.first]);
  const [wallpaperOpen,setWallpaperOpen]=reactExports.useState(false);
  reactExports.useLayoutEffect(()=>{
    const root=document.documentElement;
    const backdrop=document.getElementById("root");
    if(!wallpaper||!backdrop)return;
    backdrop.style.backgroundImage='url("'+wallpaper.dataUrl+'")';
    backdrop.style.backgroundPosition=wallpaper.x+'% '+wallpaper.y+'%';
    backdrop.style.backgroundSize=wallpaper.fit==='contain'?'contain':'cover';
    root.setAttribute("data-bi-workspace-wallpaper","");
    return ()=>{
      root.removeAttribute("data-bi-workspace-wallpaper");
      backdrop.style.removeProperty("background-image");
      backdrop.style.removeProperty("background-position");
      backdrop.style.removeProperty("background-size");
    };
  },[wallpaper]);
  reactExports.useEffect(()=>{
    if(!state)return;
    let current=true;
    void window.desktop.getWallpaper().then(value=>{if(current)setWallpaper(value);}).catch(()=>{});
    return ()=>{current=false;};
  },[Boolean(state)]);
  const [startupAttempt, retryStartup] = reactExports.useReducer(n => n + 1, 0);
  reactExports.useEffect(() => {
    let cancelled = false;
    setStartupError(false);
    const timeout = setTimeout(() => { if (!cancelled) setStartupError(true); }, 8000);
    void window.desktop.getState().then((next) => {
      if (!cancelled) { setStartupError(false); setState(next); }
    }).catch(() => { if (!cancelled) setStartupError(true); }).finally(() => clearTimeout(timeout));
    return () => { cancelled = true; clearTimeout(timeout); };
  }, [startupAttempt]);
  reactExports.useEffect(() => {
    if (state) void window.desktop.confirmWorkspaceReady().catch(() => setStartupError(true));
  }, [Boolean(state)]);
  const [messages, setMessages] = reactExports.useState([]);
  const [unreadCounts, setUnreadCounts] = reactExports.useState({});
  const [statuses, setStatuses] = reactExports.useState({});
  const [addOpen, setAddOpen] = reactExports.useState(false);
  const openingAccountDialog = reactExports.useRef(false);
  const [utilityWorkspace, updateUtilityWorkspace] = reactExports.useState(() =>
    readWorkspaceUiPreference("workspace", value => value === "settings", void 0)
  );
  function setUtilityWorkspace(value) {
    saveWorkspaceUiPreference("workspace", value === "settings" ? value : void 0);
    updateUtilityWorkspace(value);
  }
  const settingsOpen = utilityWorkspace === "settings";
  const [updateDialogOpen, setUpdateDialogOpen] = reactExports.useState(false);
  const [updateButtonHost, setUpdateButtonHost] = reactExports.useState(null);
  const [confirmRemove, setConfirmRemove] = reactExports.useState();
  const [confirmCloseOpen, setConfirmCloseOpen] = reactExports.useState(false);
  const [accountSettingsAccountId, setAccountSettingsAccountId] = reactExports.useState();
  const [conversationId, setConversationId] = reactExports.useState("");
  const [notice, setNotice] = reactExports.useState();
  const [noticeProgress, setNoticeProgress] = reactExports.useState();
  const [accountPanelWidth, setAccountPanelWidth] = reactExports.useState(150);
  const [signalUpdating, setSignalUpdating] = reactExports.useState(false);
  const [signalReadyVersion, setSignalReadyVersion] = reactExports.useState();
  const [signalScheduled, setSignalScheduled] = reactExports.useState(false);
  const [signalRecovery, setSignalRecovery] = reactExports.useState();
  const [signalPlanBusy, setSignalPlanBusy] = reactExports.useState(false);
  const [signalUpdateCheck, setSignalUpdateCheck] = reactExports.useState();
  const [signalVerificationStates, setSignalVerificationStates] = reactExports.useState({});
  const [signalUpdateNotice, setSignalUpdateNotice] = reactExports.useState();
  const signalProgressDismissed = reactExports.useRef(false);
  const useSignalNotice = !utilityWorkspace && state?.selectedPlatform === "signal" && !notice && !!signalUpdateNotice;
  const displayedNotice = programNoticeChinese(useSignalNotice ? signalUpdateNotice.message : notice);
  const displayedNoticeProgress = useSignalNotice ? signalUpdateNotice.progress : noticeProgress;
  const [workspacePreview, setWorkspacePreview] = reactExports.useState();
  const [accountLifecycleRevision, setAccountLifecycleRevision] = reactExports.useState(0);
  const mainPanels = reactExports.useRef(null);
  const accountPanel = reactExports.useRef(null);
  const contentArea = reactExports.useRef(null);
  const webSurface = reactExports.useRef(null);
  const signalSurface = reactExports.useRef(null);
  const stopAccountResize = reactExports.useRef(void 0);
  const knownAccountIds = reactExports.useRef(/* @__PURE__ */ new Set());
  const latestState = reactExports.useRef(void 0);
  const seenMessageIds = reactExports.useRef(/* @__PURE__ */ new Set());
  const activeUnreadTarget = reactExports.useRef({ conversationId: "default" });
  const unreadEventRevision = reactExports.useRef(0);
  reactExports.useEffect(() => {
    const visibleAccountIds = new Set((state?.accounts || []).filter((account) => !isAccountHidden(account)).map((account) => account.id));
    const total = Object.entries(unreadCounts).reduce(
      (sum, [accountId, count]) => sum + (visibleAccountIds.has(accountId) ? count : 0),
      0
    );
    document.title = total > 0 ? `(${unreadLabel(total)}) 法的超级翻译器` : "法的超级翻译器";
  }, [state?.accounts, unreadCounts]);
  const autoSignalAttachAttempts = reactExports.useRef(/* @__PURE__ */ new Set());
  const manuallyClosedAccountIds = reactExports.useRef(/* @__PURE__ */ new Set());
  const webResizeFrame = reactExports.useRef(void 0);
  const telegramResizeBoundsTimer = reactExports.useRef(void 0);
  const telegramSidebarResizeActive = reactExports.useRef(false);
  const telegramNativeViewSuspended = reactExports.useRef(false);
  const telegramResizeAccountId = reactExports.useRef(void 0);
  const telegramResizeSnapshotRequestId = reactExports.useRef(0);
  const pendingWebBounds = reactExports.useRef(void 0);
  const lastSentWebBounds = reactExports.useRef(void 0);
  const panelResizeFrame = reactExports.useRef(void 0);
  const pendingPanelWidth = reactExports.useRef(void 0);
  const signalResizeFrame = reactExports.useRef(void 0);
  const pendingSignalPlacement = reactExports.useRef(void 0);
  const activeSignalAccountId = reactExports.useRef(void 0);
  const signalOverlayUiOpen = reactExports.useRef(false);
  const signalSettingsFocus = reactExports.useRef(null);
  const signalSettingsHandoff = reactExports.useRef(null);
  const signalAttachRunId = reactExports.useRef(0);
  const [attachedSignalAccountIds, setAttachedSignalAccountIds] = reactExports.useState(() => /* @__PURE__ */ new Set());
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const save = reactExports.useCallback(async (next) => {
    setState(next);
    await window.desktop.setState(next);
  }, []);
  reactExports.useEffect(() => {
    let disposed = false;
    const unsubscribeNoticeDismissed = window.desktop.onWorkspaceNoticeDismissed(() => {
      signalProgressDismissed.current = true;
      setSignalUpdateNotice(void 0);
      setNotice(void 0);
      setNoticeProgress(void 0);
    });
    const unsubscribe = window.desktop.onEvent((event) => {
      if (event.type === "state-updated") {
        if (event.fromWhatsAppNotification === true || event.fromSignalVerification === true) setUtilityWorkspace(void 0);
        if (event.fromSignalVerification === true) setAccountSettingsAccountId(void 0);
        setState(event.state);
        return;
      }
      if (event.type === "message") {
        const messageKey = `${event.message.accountId}:${event.message.id}`;
        const isNewMessage = !seenMessageIds.current.has(messageKey);
        if (isNewMessage) {
          seenMessageIds.current.add(messageKey);
          if (seenMessageIds.current.size > 1600) {
            for (const key of seenMessageIds.current) {
              seenMessageIds.current.delete(key);
              if (seenMessageIds.current.size <= 1200) break;
            }
          }
        }
        const messagePlatform = latestState.current?.accounts.find((account) => account.id === event.message.accountId)?.platform;
        if (isNewMessage && event.message.direction === "incoming" && messagePlatform !== "telegram") {
          const activeTarget = activeUnreadTarget.current;
          const isVisibleThread = document.hasFocus() && activeTarget.accountId === event.message.accountId && activeTarget.conversationId === event.message.conversationId;
          if (!isVisibleThread) {
            unreadEventRevision.current += 1;
            setUnreadCounts((items) => incrementAccountUnread(items, event.message.accountId));
          }
        }
        setMessages((items) => {
          const duplicateIndex = items.findIndex((item) => item.id === event.message.id && item.accountId === event.message.accountId);
          if (duplicateIndex >= 0) {
            const next = [...items];
            next[duplicateIndex] = event.message;
            return next;
          }
          return [...items.slice(-499), event.message];
        });
      }
      if (event.type === "connection") {
        const connectionStatus = event.status.toLowerCase();
        setStatuses((items) => {
          if (connectionStatus === "managed signal process ready" &&
              !["正在启动…", "正在重试启动…", "后台启动较慢，可点击账号查看"].includes(items[event.accountId])) return items;
          return { ...items, [event.accountId]: event.status };
        });
        if (connectionStatus.includes("managed signal closed")) {
          autoSignalAttachAttempts.current.delete(event.accountId);
          setAttachedSignalAccountIds((items) => {
            if (!items.has(event.accountId)) return items;
            const next = new Set(items);
            next.delete(event.accountId);
            return next;
          });
        }
        if (connectionStatus.includes("signal window ready")) {
          const signalAccount = latestState.current?.accounts.find((item) => item.id === event.accountId && item.platform === "signal");
          if (signalAccount && activeSignalAccountId.current !== event.accountId) {
            void window.desktop.setSignalWindowVisible(signalAccount, false).catch(() => void 0);
          }
          setAttachedSignalAccountIds((items) => {
            if (items.has(event.accountId)) return items;
            const next = new Set(items);
            next.add(event.accountId);
            return next;
          });
        }
      }
      if (event.type === "unread") {
        unreadEventRevision.current += 1;
        setUnreadCounts((items) => applyExternalUnread(items, event.accountId, event.count));
      }
      if (event.type === "workspace-preview") {
        setWorkspacePreview((current) => current?.accountId === event.accountId && current.dataUrl === event.dataUrl ? current : { accountId: event.accountId, dataUrl: event.dataUrl });
      }
      if (event.type === "signal-update-check") setSignalUpdateCheck(event);
      if (event.type === "signal-verification") {
        const record = { status: event.status };
        setSignalVerificationStates(items => ({ ...items, [event.accountId]: record }));
        window.setTimeout(() => setSignalVerificationStates(items => {
          if (items[event.accountId] !== record) return items;
          const next = { ...items };
          delete next[event.accountId];
          return next;
        }), event.status === "waiting" ? 1800000 : 15000);
      }
      if (event.type === "signal-update-recovery") setSignalRecovery(event);
      if (event.type === "signal-update") {
        if (event.status === "complete" || event.status === "error") {
          setSignalUpdateCheck({ label: event.message, checkedAt: Date.now() });
        }
        if (event.status === "ready") {
          setSignalReadyVersion(event.version);
          setSignalScheduled(!!event.scheduled);
          return;
        }
        if (["complete", "error", "recovering"].includes(event.status)) {
          setSignalReadyVersion(void 0);
          setSignalScheduled(false);
        }
        if (event.status === "recovering") {
          setSignalUpdating(false);
          setSignalUpdateNotice(void 0);
          return;
        }
        const running = ["checking", "downloading", "installing"].includes(event.status);
        if (event.status === "checking" && event.progress === 0) signalProgressDismissed.current = false;
        setSignalUpdating(running);
        if (!running || !signalProgressDismissed.current) {
          setSignalUpdateNotice({ message: event.message, progress: running ? event.progress ?? 0 : void 0 });
        }
      }
      if (event.type === "app-patch") {
        if (event.status === "checking" || event.status === "available" || event.status === "downloading" || event.status === "ready" || event.status === "applying" || event.status === "up-to-date" || event.status === "error") {
          setNotice(void 0);
          setNoticeProgress(void 0);
        } else {
          setNotice(event.message);
          setNoticeProgress(void 0);
        }
      }
      if (event.type === "signal-translation" && event.status === "error") {
        setNotice(event.message);
        setStatuses((items) => ({ ...items, [event.accountId]: "翻译连接失败" }));
      }
      if (event.type === "error") {
        setNotice(event.message);
        if (event.accountId) setStatuses((items) => ({ ...items, [event.accountId]: "连接失败" }));
      }
    });
    const unreadSnapshotRevision = unreadEventRevision.current;
    void window.desktop.getUnreadCounts().then((snapshot) => {
      if (!disposed && unreadEventRevision.current === unreadSnapshotRevision) setUnreadCounts(snapshot);
    }).catch(() => {});
    return () => {
      disposed = true;
      unsubscribe();
      unsubscribeNoticeDismissed();
    };
  }, []);
  reactExports.useEffect(() => {
    let disposed = false;
    void window.desktop.isSignalDesktopUpdating().then((active) => {
      if (!disposed) setSignalUpdating(active);
    }).catch(() => {
      if (!disposed) setSignalUpdating(false);
    });
    return () => {
      disposed = true;
    };
  }, []);
  reactExports.useEffect(() => {
    const nextIds = new Set(state?.accounts.map((account) => account.id) || []);
    knownAccountIds.current = nextIds;
    setUnreadCounts((items) => {
      let changed = false;
      const next = { ...items };
      for (const accountId of Object.keys(next)) {
        if (!nextIds.has(accountId)) {
          delete next[accountId];
          changed = true;
        }
      }
      return changed ? next : items;
    });
  }, [state?.accounts]);
  reactExports.useEffect(() => {
    latestState.current = state;
  }, [state]);
  const selectedAccount = reactExports.useMemo(() => state?.accounts.find((item) => item.id === state.selectedAccountId), [state]);
  useWorkspaceUiContinuity(mainPanels, accountPanel, state?.selectedPlatform, selectedAccount?.id, utilityWorkspace);
  const accountSettingsAccount = reactExports.useMemo(
    () => state?.accounts.find((item) => item.id === accountSettingsAccountId),
    [accountSettingsAccountId, state?.accounts]
  );
  const selectedSignalIsAttached = !!selectedAccount && selectedAccount.platform === "signal" && attachedSignalAccountIds.has(selectedAccount.id);
  const selectedSignalLooksReady = selectedSignalIsAttached;
  const accounts = reactExports.useMemo(() => {
    if (!state) return [];
    const ids2 = state.accountOrder[state.selectedPlatform] || [];
    const byId = new Map(state.accounts.filter((item) => item.platform === state.selectedPlatform && !isAccountHidden(item)).map((item) => [item.id, item]));
    return ids2.map((id) => byId.get(id)).filter(Boolean);
  }, [state]);
  const selectedSignalStatus = selectedAccount?.platform === "signal" ? statuses[selectedAccount.id] || "" : "";
  const signalStartupBlocked = /启动失败|启动较慢|需要登录或验证/.test(selectedSignalStatus);
  const signalStartupHeading = signalStartupBlocked ? selectedSignalStatus.split("，")[0] :
    signalStartupPhase(selectedSignalStatus) === "正在重试" ? "正在重试启动 Signal" : "正在启动 Signal";
  const workspaceIsWeb = !!selectedAccount && webPlatforms.has(selectedAccount.platform);
  const workspaceIsSignalDesktop = selectedAccount?.platform === "signal";
  const modalIsOpen = feedbackOpen || wallpaperOpen || addOpen || !!utilityWorkspace || updateDialogOpen || !!confirmRemove || !!accountSettingsAccountId || confirmCloseOpen;
  const conversations = reactExports.useMemo(
    () => summarizeConversations(messages, selectedAccount?.id, conversationId),
    [messages, selectedAccount?.id, conversationId]
  );
  const activeConversationId = conversationId.trim() || conversations[0]?.id || "default";
  reactExports.useEffect(() => {
    activeUnreadTarget.current = { accountId: selectedAccount?.id, conversationId: activeConversationId };
  }, [selectedAccount?.id, activeConversationId]);
  const webBounds = reactExports.useCallback(() => {
    const rect = webSurface.current?.getBoundingClientRect();
    if (!rect) return void 0;
    return {
      x: Math.round(rect.x),
      y: Math.round(rect.y),
      width: Math.round(rect.width),
      height: Math.round(rect.height)
    };
  }, []);
  const updateBounds = reactExports.useCallback(() => {
    const bounds = webBounds();
    if (!bounds) return Promise.resolve();
    const previous = lastSentWebBounds.current;
    if (previous && previous.x === bounds.x && previous.y === bounds.y && previous.width === bounds.width && previous.height === bounds.height) {
      return Promise.resolve();
    }
    lastSentWebBounds.current = bounds;
    return window.desktop.setViewBounds(bounds);
  }, [webBounds]);
  reactExports.useCallback((panelWidth) => {
    const panels = mainPanels.current?.getBoundingClientRect();
    const surface = webSurface.current?.getBoundingClientRect();
    if (!panels || !surface) return void 0;
    const x = Math.round(panels.left + railWidth + panelWidth + resizeHandleWidth);
    const width = Math.max(80, Math.round(panels.width - railWidth - panelWidth - resizeHandleWidth));
    return {
      x,
      y: Math.round(surface.y),
      width,
      height: Math.round(surface.height)
    };
  }, []);
  const moveWebBoundsNow = reactExports.useCallback((forcedBounds) => {
    const bounds = forcedBounds || webBounds();
    if (!bounds) return;
    const previous = lastSentWebBounds.current;
    if (previous && previous.x === bounds.x && previous.y === bounds.y && previous.width === bounds.width && previous.height === bounds.height) return;
    lastSentWebBounds.current = bounds;
    void window.desktop.setViewBounds(bounds).catch(() => void 0);
  }, [webBounds]);
  const scheduleWebBoundsSync = reactExports.useCallback((forcedBounds) => {
    if (telegramNativeViewSuspended.current) return;
    pendingWebBounds.current = forcedBounds;
    if (telegramSidebarResizeActive.current) {
      if (telegramResizeBoundsTimer.current !== void 0) return;
      telegramResizeBoundsTimer.current = window.setTimeout(() => {
        telegramResizeBoundsTimer.current = void 0;
        const bounds = pendingWebBounds.current;
        pendingWebBounds.current = void 0;
        moveWebBoundsNow(bounds);
      }, 80);
      return;
    }
    if (webResizeFrame.current !== void 0) return;
    webResizeFrame.current = window.requestAnimationFrame(() => {
      webResizeFrame.current = void 0;
      const bounds = pendingWebBounds.current;
      pendingWebBounds.current = void 0;
      moveWebBoundsNow(bounds);
    });
  }, [moveWebBoundsNow]);
  const signalBounds = reactExports.useCallback(() => {
    const rect = signalSurface.current?.getBoundingClientRect();
    if (!rect) return void 0;
    return {
      x: Math.round(rect.x),
      y: Math.round(rect.y),
      width: Math.round(rect.width),
      height: Math.round(rect.height)
    };
  }, []);
  reactExports.useCallback((panelWidth) => {
    const panels = mainPanels.current?.getBoundingClientRect();
    const surface = signalSurface.current?.getBoundingClientRect();
    if (!panels || !surface) return void 0;
    const x = Math.round(panels.left + railWidth + panelWidth + resizeHandleWidth);
    const width = Math.max(80, Math.round(panels.width - railWidth - panelWidth - resizeHandleWidth));
    return {
      x,
      y: Math.round(surface.y),
      width,
      height: Math.round(surface.height)
    };
  }, []);
  const syncSignalBounds = reactExports.useCallback((visible = true) => {
    if (!selectedAccount || selectedAccount.platform !== "signal" || !selectedSignalIsAttached) return;
    if (visible && signalOverlayUiOpen.current) return;
    if (visible && activeSignalAccountId.current !== selectedAccount.id) return;
    const bounds = signalBounds();
    if (bounds) void window.desktop.setSignalWindowVisible(selectedAccount, visible, bounds).catch(() => void 0);
  }, [selectedAccount, selectedSignalIsAttached, signalBounds]);
  const moveSignalBoundsNow = reactExports.useCallback((visible = true, forcedBounds) => {
    if (!selectedAccount || selectedAccount.platform !== "signal") return;
    if (visible && signalOverlayUiOpen.current) return;
    if (visible && activeSignalAccountId.current !== selectedAccount.id) return;
    const bounds = forcedBounds || signalBounds();
    if (!bounds) return;
    window.desktop.moveSignalWindow(selectedAccount, visible, bounds);
  }, [selectedAccount, selectedSignalIsAttached, signalBounds]);
  const scheduleSignalBoundsSync = reactExports.useCallback((visible = true, forcedBounds) => {
    pendingSignalPlacement.current = { visible, bounds: forcedBounds };
    if (signalResizeFrame.current !== void 0) return;
    signalResizeFrame.current = window.requestAnimationFrame(() => {
      signalResizeFrame.current = void 0;
      const placement = pendingSignalPlacement.current;
      pendingSignalPlacement.current = void 0;
      moveSignalBoundsNow(placement?.visible ?? visible, placement?.bounds);
    });
  }, [moveSignalBoundsNow]);
  const hideSignalForOverlayUi = reactExports.useCallback(() => {
    if (!selectedAccount || selectedAccount.platform !== "signal" || !selectedSignalIsAttached) return;
    const supersedeRestore = !!signalSettingsHandoff.current;
    signalSettingsHandoff.current = null;
    if (!signalOverlayUiOpen.current || supersedeRestore) {
      signalOverlayUiOpen.current = true;
      window.desktop.setSignalWorkspaceOverlay(true, supersedeRestore);
    }
    if(signalResizeFrame.current!==void 0)window.cancelAnimationFrame(signalResizeFrame.current);
    signalResizeFrame.current=void 0;
    pendingSignalPlacement.current=void 0;
    const bounds = signalBounds();
    void window.desktop.setSignalWindowVisible(selectedAccount, false, bounds).catch(() => void 0);
  }, [selectedAccount, selectedSignalIsAttached, signalBounds]);
  const openAddAccount = reactExports.useCallback(() => {
    hideSignalForOverlayUi();
    setNotice(void 0);
    setAddOpen(true);
  }, [hideSignalForOverlayUi]);
  const openSettings = reactExports.useCallback(() => {
    hideSignalForOverlayUi();
    setNotice(void 0);
    setUtilityWorkspace("settings");
  }, [hideSignalForOverlayUi]);
  reactExports.useEffect(() => window.desktop.onCloseRequested(() => {
    hideSignalForOverlayUi();
    setAccountSettingsAccountId(void 0);
    setConfirmCloseOpen(true);
  }), [hideSignalForOverlayUi]);
  reactExports.useEffect(() => {
    const accountId = selectedAccount?.platform === "signal" ? selectedAccount.id : void 0;
    if (activeSignalAccountId.current === accountId) return;
    activeSignalAccountId.current = accountId;
    window.desktop.setActiveSignalAccount(accountId);
  }, [selectedAccount?.id, selectedAccount?.platform]);
  reactExports.useEffect(() => {
    const node = webSurface.current;
    if (!node) return;
    const observer = new ResizeObserver(() => scheduleWebBoundsSync());
    observer.observe(node);
    scheduleWebBoundsSync();
    return () => observer.disconnect();
  }, [scheduleWebBoundsSync, selectedAccount?.id]);
  reactExports.useEffect(() => {
    const syncNoticeOverlay = () => {
      const rect = contentArea.current?.getBoundingClientRect();
      window.desktop.setWorkspaceNotice(displayedNotice, rect ? {
        x: Math.round(rect.x),
        y: Math.round(rect.y),
        width: Math.round(rect.width),
        height: Math.round(rect.height)
      } : void 0, displayedNoticeProgress);
    };
    syncNoticeOverlay();
    if (!displayedNotice || !contentArea.current) return;
    const observer = new ResizeObserver(syncNoticeOverlay);
    observer.observe(contentArea.current);
    window.addEventListener("resize", syncNoticeOverlay);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", syncNoticeOverlay);
    };
  }, [displayedNotice, displayedNoticeProgress]);
  reactExports.useEffect(() => () => window.desktop.setWorkspaceNotice(void 0), []);
  reactExports.useEffect(() => {
    const node = signalSurface.current;
    if (!node || !selectedAccount || selectedAccount.platform !== "signal") return;
    const observer = new ResizeObserver(() => {
      scheduleSignalBoundsSync(true);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [selectedAccount?.id, selectedSignalIsAttached, scheduleSignalBoundsSync]);
  reactExports.useLayoutEffect(() => {
    const isSignal=selectedAccount?.platform==="signal";
    const unblock=()=>{
      if(!signalOverlayUiOpen.current)return;
      signalOverlayUiOpen.current=false;
      window.desktop.setSignalWorkspaceOverlay(false);
    };
    if(!isSignal){signalSettingsFocus.current=null;signalSettingsHandoff.current=null;unblock();return;}
    if(modalIsOpen){
      if (signalSettingsHandoff.current) {
        signalSettingsHandoff.current = null;
        window.desktop.setSignalWorkspaceOverlay(true, true);
        if (selectedSignalIsAttached) syncSignalBounds(false);
      }
      if(!signalOverlayUiOpen.current){
        signalOverlayUiOpen.current=true;
        window.desktop.setSignalWorkspaceOverlay(true);
        if(selectedSignalIsAttached)syncSignalBounds(false);
      }
      return;
    }
    if(!signalOverlayUiOpen.current){if(selectedSignalIsAttached)syncSignalBounds(true);return;}
    const handoff = signalSettingsHandoff.current;
    if (handoff && handoff.id !== selectedAccount.id) {
      signalSettingsHandoff.current = null;
      signalSettingsFocus.current = null;
    }
    let revealFrame;
    const focusFrame=window.requestAnimationFrame(()=>{
      if (activeSignalAccountId.current !== selectedAccount.id ||
          document.querySelector('.modal-backdrop .modal[aria-modal="true"]')) return;
      const opener = signalSettingsFocus.current;
      signalSettingsFocus.current = null;
      const focusTarget = opener?.isConnected && opener.getClientRects().length ? opener :
        handoff?.id === selectedAccount.id ? accountPanel.current?.querySelector(".account-row.active") : null;
      focusTarget?.focus({ preventScroll: true });
      revealFrame=window.requestAnimationFrame(()=>{
        if(document.querySelector('.modal-backdrop .modal[aria-modal="true"]') ||
            activeSignalAccountId.current!==selectedAccount.id)return;
        const bounds = handoff?.id === selectedAccount.id && selectedSignalIsAttached ? signalBounds() : null;
        if (bounds && signalSettingsHandoff.current === handoff) {
          if (handoff.pending) return;
          handoff.pending = true;
          const finish = (restored) => {
            if (signalSettingsHandoff.current !== handoff || activeSignalAccountId.current !== handoff.id) return;
            signalSettingsHandoff.current = null;
            if (restored) signalOverlayUiOpen.current = false;
            else {
              unblock();
              syncSignalBounds(true);
            }
          };
          void window.desktop.restoreSignalAccountSettings(selectedAccount.id, bounds).then(finish, () => finish(false));
          return;
        }
        if (signalSettingsHandoff.current === handoff) signalSettingsHandoff.current = null;
        unblock();
        if(selectedSignalIsAttached)syncSignalBounds(true);
      });
    });
    return () => {
      window.cancelAnimationFrame(focusFrame);
      if (revealFrame !== undefined) window.cancelAnimationFrame(revealFrame);
    };
  }, [modalIsOpen, selectedAccount?.id, selectedSignalIsAttached, signalBounds, syncSignalBounds]);
  reactExports.useEffect(() => {
    if (!selectedAccount || selectedAccount.platform !== "signal" || !selectedSignalIsAttached) return;
    if (modalIsOpen) return;
    const syncOnFocus = () => syncSignalBounds(true);
    window.addEventListener("focus", syncOnFocus);
    return () => window.removeEventListener("focus", syncOnFocus);
  }, [modalIsOpen, selectedAccount?.id, selectedSignalIsAttached, syncSignalBounds]);
  reactExports.useEffect(() => {
    if (!signalDesktopSupported) return;
    if (!selectedAccount || selectedAccount.platform !== "signal") return;
    if (selectedSignalIsAttached) return;
    if (modalIsOpen || signalUpdating) return;
    const bounds = signalBounds();
    if (!bounds || autoSignalAttachAttempts.current.has(selectedAccount.id) || manuallyClosedAccountIds.current.has(selectedAccount.id)) return;
    const attachRunId = signalAttachRunId.current;
    const account = selectedAccount;
    autoSignalAttachAttempts.current.add(selectedAccount.id);
    setNotice(void 0);
    setStatuses((items) => ({ ...items, [selectedAccount.id]: "正在启动 Signal" }));
    void window.desktop.attachSignalWindow(account, bounds).then(() => {
      if (signalAttachRunId.current !== attachRunId || activeSignalAccountId.current !== account.id) {
        void window.desktop.setSignalWindowVisible(account, false).catch(() => void 0);
        return;
      }
      setNotice(void 0);
      setAttachedSignalAccountIds((items) => {
        const next = new Set(items);
        next.add(account.id);
        return next;
      });
    }).catch((error) => {
      if (signalAttachRunId.current !== attachRunId || activeSignalAccountId.current !== account.id) return;
      setNotice(error instanceof Error ? error.message : String(error));
      setStatuses((items) => ({ ...items, [account.id]: "Signal 启动失败" }));
      autoSignalAttachAttempts.current.delete(account.id);
    });
  }, [accountLifecycleRevision, modalIsOpen, selectedAccount?.id, selectedSignalIsAttached, signalBounds, signalUpdating]);
  reactExports.useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        if (modalIsOpen && workspaceIsWeb) {
          await window.desktop.activateView(void 0);
          return;
        }
        if (selectedAccount && manuallyClosedAccountIds.current.has(selectedAccount.id)) {
          await window.desktop.activateView(void 0);
          return;
        }
        if (selectedAccount && webPlatforms.has(selectedAccount.platform)) await updateBounds();
        if (cancelled) return;
        await window.desktop.activateView(selectedAccount);
      } catch (error) {
        if (!cancelled) setNotice(error instanceof Error ? error.message : String(error));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [accountLifecycleRevision, modalIsOpen, selectedAccount, updateBounds, workspaceIsWeb]);
  reactExports.useEffect(() => {
    if (!selectedAccount || webPlatforms.has(selectedAccount.platform) || selectedAccount.platform === "signal") return;
    void window.desktop.startAccount(selectedAccount);
  }, [selectedAccount?.id]);
  reactExports.useEffect(() => {
    if (!selectedAccount || workspaceIsWeb || conversationId.trim() || !conversations[0]) return;
    setConversationId(conversations[0].id);
  }, [selectedAccount?.id, workspaceIsWeb, conversationId, conversations]);
  reactExports.useEffect(() => {
    return () => {
      stopAccountResize.current?.();
      if (webResizeFrame.current !== void 0) window.cancelAnimationFrame(webResizeFrame.current);
      pendingWebBounds.current = void 0;
      if (telegramResizeBoundsTimer.current !== void 0) window.clearTimeout(telegramResizeBoundsTimer.current);
      telegramResizeBoundsTimer.current = void 0;
      telegramSidebarResizeActive.current = false;
      telegramNativeViewSuspended.current = false;
      telegramResizeAccountId.current = void 0;
      telegramResizeSnapshotRequestId.current += 1;
      if (panelResizeFrame.current !== void 0) window.cancelAnimationFrame(panelResizeFrame.current);
      pendingPanelWidth.current = void 0;
      if (signalResizeFrame.current !== void 0) window.cancelAnimationFrame(signalResizeFrame.current);
      pendingSignalPlacement.current = void 0;
    };
  }, []);
  reactExports.useEffect(() => {
    if (signalResizeFrame.current !== void 0) {
      window.cancelAnimationFrame(signalResizeFrame.current);
      signalResizeFrame.current = void 0;
    }
    pendingSignalPlacement.current = void 0;
  }, [selectedAccount?.id]);
  const selectPlatform = async (platform) => {
    setUtilityWorkspace(void 0);
    const current = latestState.current || state;
    if (!current) return;
    const run = ++signalAttachRunId.current;
    const rememberedAccountId = current.selectedAccountIdsByPlatform[platform];
    const visibleOnPlatform = (item) => item.platform === platform && !isAccountHidden(item);
    const selectedAccountId = rememberedAccountId && current.accounts.some((item) => item.id === rememberedAccountId && visibleOnPlatform(item)) ? rememberedAccountId : current.accountOrder[platform]?.find((id) => current.accounts.some((item) => item.id === id && visibleOnPlatform(item)));
    const nextAccount = current.accounts.find((item) => item.id === selectedAccountId);
    const nextSignalAccountId = nextAccount?.platform === "signal" ? nextAccount.id : void 0;
    const selectedAccountIdsByPlatform = { ...current.selectedAccountIdsByPlatform };
    if (selectedAccountId) selectedAccountIdsByPlatform[platform] = selectedAccountId;
    else delete selectedAccountIdsByPlatform[platform];
    activeSignalAccountId.current = nextSignalAccountId;
    window.desktop.setActiveSignalAccount(nextSignalAccountId);
    setConversationId("");
    const next = { ...current, selectedPlatform: platform, selectedAccountId, selectedAccountIdsByPlatform };
    latestState.current = next;
    try {
      await save(next);
    } catch (error) {
      if (signalAttachRunId.current === run) setNotice("切换平台后保存选择失败：" + (error instanceof Error ? error.message : String(error)));
    }
  };
  const selectAccount = async (account) => {
    setUtilityWorkspace(void 0);
    const current = latestState.current || state;
    if (!current) return;
    const switchRunId = signalAttachRunId.current + 1;
    signalAttachRunId.current = switchRunId;
    const previousAccount = current.accounts.find(item => item.id === current.selectedAccountId);
    const nextSignalAccountId = account.platform === "signal" ? account.id : void 0;
    const targetIsAttachedSignal = account.platform === "signal" && attachedSignalAccountIds.has(account.id);
    const previousWasAttachedSignal = previousAccount?.platform === "signal" && previousAccount.id !== account.id && attachedSignalAccountIds.has(previousAccount.id);
    const nextState = {
      ...current,
      selectedPlatform: account.platform,
      selectedAccountId: account.id,
      selectedAccountIdsByPlatform: {
        ...current.selectedAccountIdsByPlatform,
        [account.platform]: account.id
      }
    };
    activeSignalAccountId.current = nextSignalAccountId;
    window.desktop.setActiveSignalAccount(nextSignalAccountId, targetIsAttachedSignal && previousWasAttachedSignal);
    setConversationId("");
    latestState.current = nextState;
    setState(nextState);
    const persistSelection = window.desktop.setState(nextState);
    void persistSelection.catch((error) => {
      if (signalAttachRunId.current === switchRunId) setNotice(error instanceof Error ? error.message : String(error));
    });
    void (async () => {
      if (targetIsAttachedSignal) {
        const bounds = signalBounds();
        try {
          await window.desktop.setSignalWindowVisible(account, true, bounds);
        } catch (error) {
          if (signalAttachRunId.current !== switchRunId) return;
          if (previousWasAttachedSignal && previousAccount) {
            const rollbackState = {
              ...nextState,
              selectedPlatform: previousAccount.platform,
              selectedAccountId: previousAccount.id,
              selectedAccountIdsByPlatform: {
                ...nextState.selectedAccountIdsByPlatform,
                [previousAccount.platform]: previousAccount.id
              }
            };
            activeSignalAccountId.current = previousAccount.id;
            window.desktop.setActiveSignalAccount(previousAccount.id);
            latestState.current = rollbackState;
            setState(rollbackState);
            await persistSelection.catch(() => void 0);
            if (signalAttachRunId.current !== switchRunId) return;
            await window.desktop.setState(rollbackState).catch(() => void 0);
            if (signalAttachRunId.current !== switchRunId) return;
            await window.desktop.setSignalWindowVisible(previousAccount, true, bounds).catch(() => void 0);
          } else {
            setAttachedSignalAccountIds((items) => {
              if (!items.has(account.id)) return items;
              const next = new Set(items);
              next.delete(account.id);
              return next;
            });
          }
          if (signalAttachRunId.current === switchRunId) setNotice(`Signal 账号切换失败：${error instanceof Error ? error.message : String(error)}`);
          return;
        }
        if (signalAttachRunId.current !== switchRunId) return;
        setNotice(void 0);
      }
      if (previousWasAttachedSignal && signalAttachRunId.current === switchRunId) {
        await window.desktop.setSignalWindowVisible(previousAccount, false).catch(() => void 0);
      }
    })();
  };
  const toggleAccountTranslation = async (accountId, enabled) => {
    const current = latestState.current || state;
    const account = current?.accounts.find(item=>item.id===accountId);
    if(!account)throw Error('找不到该账号');
    const updated={...account,translationEnabled:enabled};
    await save({...current,accounts:current.accounts.map(item=>item.id===accountId?updated:item)});
    await window.desktop.applyAccountPreferences(updated);
  };
  const saveAccountSettings = async (accountId, values) => {
    const currentState = latestState.current || state;
    if (!currentState) return;
    const currentAccount = currentState.accounts.find((item) => item.id === accountId);
    if (!currentAccount) throw new Error("找不到该账号，请重新打开账号设置");
    const trimmedLabel = values.label.trim();
    if (!trimmedLabel) throw new Error("账号名称不能为空");
    const updated = {
      ...currentAccount,
      label: trimmedLabel,
      zoom: values.zoom,
      translationEnabled: values.translationEnabled,
      translationSize: values.translationSize,
      translationColor: values.translationColor
    };
    const next = {
      ...currentState,
      accounts: currentState.accounts.map((item) => item.id === accountId ? updated : item)
    };
    await save(next);
    const signalPreferencesChanged=(currentAccount.zoom||100)!==updated.zoom ||
      (currentAccount.translationEnabled!==false)!==updated.translationEnabled ||
      (currentAccount.translationSize||15)!==updated.translationSize ||
      (currentAccount.translationColor||"#d8ff00")!==updated.translationColor;
    if(currentAccount.platform!=="signal" || signalPreferencesChanged) {
      await window.desktop.applyAccountPreferences(updated).catch((error) => setNotice(error instanceof Error ? error.message : String(error)));
    }
    const visibleSignalId = activeSignalAccountId.current;
    if (currentAccount.platform === "signal" && visibleSignalId && signalOverlayUiOpen.current) {
      signalSettingsHandoff.current = { id: visibleSignalId };
    }
    setAccountSettingsAccountId(void 0);
  };
  const openAccountSettings = (event, account) => {
    event.preventDefault();
    event.stopPropagation();
    if(account.platform==="signal" && event.currentTarget instanceof HTMLElement)signalSettingsFocus.current=event.currentTarget;
    hideSignalForOverlayUi();
    setNotice(void 0);
    setAccountSettingsAccountId(account.id);
  };
  const startAccountAction = async (account) => {
    manuallyClosedAccountIds.current.delete(account.id);
    setAccountLifecycleRevision((value) => value + 1);
    await selectAccount(account);
    if (webPlatforms.has(account.platform)) {
      setStatuses((items) => ({ ...items, [account.id]: "正在启动" }));
      await window.desktop.startAccount(account).then(() => setStatuses((items) => ({ ...items, [account.id]: "Ready" }))).catch((error) => {
        setStatuses((items) => ({ ...items, [account.id]: "启动失败" }));
        setNotice(error instanceof Error ? error.message : String(error));
      });
    }
    if (account.platform === "signal" && signalDesktopSupported) {
      autoSignalAttachAttempts.current.delete(account.id);
      const bounds = signalBounds();
      if (bounds) {
        const attachRunId = signalAttachRunId.current;
        autoSignalAttachAttempts.current.add(account.id);
        setStatuses((items) => ({ ...items, [account.id]: "正在启动 Signal" }));
        await window.desktop.attachSignalWindow(account, bounds).then(() => {
          if (signalAttachRunId.current !== attachRunId || activeSignalAccountId.current !== account.id) {
            void window.desktop.setSignalWindowVisible(account, false).catch(() => void 0);
            return;
          }
          setNotice(void 0);
          setAttachedSignalAccountIds((items) => new Set(items).add(account.id));
        }).catch((error) => {
          if (signalAttachRunId.current !== attachRunId || activeSignalAccountId.current !== account.id) return;
          autoSignalAttachAttempts.current.delete(account.id);
          setNotice(error instanceof Error ? error.message : String(error));
        });
      }
    }
  };
  const refreshAccountAction = async (account) => {
    manuallyClosedAccountIds.current.delete(account.id);
    setAccountLifecycleRevision((value) => value + 1);
    if (account.platform === "signal") {
      autoSignalAttachAttempts.current.add(account.id);
    }
    setStatuses((items) => ({ ...items, [account.id]: "正在刷新" }));
    await window.desktop.refreshAccount(account).then(() => setStatuses((items) => ({ ...items, [account.id]: "Ready" }))).catch((error) => {
      setStatuses((items) => ({ ...items, [account.id]: "刷新失败" }));
      setNotice(error instanceof Error ? error.message : String(error));
    }).finally(() => {
      if (account.platform !== "signal") return;
      autoSignalAttachAttempts.current.delete(account.id);
      setAttachedSignalAccountIds((items) => {
        const next = new Set(items);
        next.delete(account.id);
        return next;
      });
      setAccountLifecycleRevision((value) => value + 1);
    });
  };
  const closeAccountAction = async (account) => {
    manuallyClosedAccountIds.current.add(account.id);
    setAccountLifecycleRevision((value) => value + 1);
    autoSignalAttachAttempts.current.delete(account.id);
    setAttachedSignalAccountIds((items) => {
      const next = new Set(items);
      next.delete(account.id);
      return next;
    });
    await window.desktop.closeAccount(account).then(() => setStatuses((items) => ({ ...items, [account.id]: "已关闭" }))).catch((error) => {
      manuallyClosedAccountIds.current.delete(account.id);
      setAccountLifecycleRevision((value) => value + 1);
      setStatuses((items) => ({ ...items, [account.id]: "关闭失败" }));
      setNotice(error instanceof Error ? error.message : String(error));
    });
  };
  const scheduleSignalUpdateAction = async () => {
    setSignalPlanBusy(true);
    try {
      await window.desktop.schedulePreparedSignalUpdate(!signalScheduled);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : String(error));
    } finally {
      setSignalPlanBusy(false);
    }
  };
  const retrySignalRecoveryAction = async (account) => {
    try {
      if (await window.desktop.retrySignalUpdateAccount(account.id)) {
        setAccountLifecycleRevision(value => value + 1);
        setStatuses(items => ({ ...items, [account.id]: "Ready" }));
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : String(error));
    }
  };
  const updateSignalDesktopAction = async (account) => {
    if (account?.platform !== "signal" || !state) return;
    const updateAlreadyRunning = await window.desktop.isSignalDesktopUpdating().catch(() => false);
    if (updateAlreadyRunning) {
      setSignalUpdating(true);
      setAccountSettingsAccountId(void 0);
      return;
    }
    setSignalUpdating(true);
    setAccountSettingsAccountId(void 0);
    setNotice(void 0);
    setNoticeProgress(void 0);
    try {
      await window.desktop.updateSignalDesktop(account);
    } catch (error) {
      setSignalUpdateNotice(current => current?.progress === void 0 && current ? current : { message: error instanceof Error ? error.message : String(error) });
    } finally {
      setAccountLifecycleRevision((value) => value + 1);
      setSignalUpdating(false);
    }
  };
  const platformDrop = async ({ active, over }) => {
    if (!state || !over || active.id === over.id) return;
    const oldIndex = state.platformOrder.indexOf(active.id);
    const newIndex = state.platformOrder.indexOf(over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    await save({ ...state, platformOrder: arrayMove(state.platformOrder, oldIndex, newIndex) });
  };
  const accountDrop = async ({ active, over }) => {
    if (!state || !over || active.id === over.id) return;
    const order = state.accountOrder[state.selectedPlatform] || [];
    const oldIndex = order.indexOf(String(active.id));
    const newIndex = order.indexOf(String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;
    await save({
      ...state,
      accountOrder: { ...state.accountOrder, [state.selectedPlatform]: arrayMove(order, oldIndex, newIndex) }
    });
  };
  const removeAccount = async (account) => {
    if (!state) return;
    const accountsLeft = state.accounts.filter((item) => item.id !== account.id);
    const order = state.accountOrder[account.platform].filter((id) => id !== account.id);
    const firstVisibleAccountId = (platform, accountIds) => accountIds.find((id) => {
      const candidate = accountsLeft.find((item) => item.id === id);
      return candidate?.platform === platform && !isAccountHidden(candidate);
    });
    const nextVisibleAccountId = firstVisibleAccountId(account.platform, order);
    const selectedAccountIdsByPlatform = { ...state.selectedAccountIdsByPlatform };
    if (selectedAccountIdsByPlatform[account.platform] === account.id) {
      if (nextVisibleAccountId) selectedAccountIdsByPlatform[account.platform] = nextVisibleAccountId;
      else delete selectedAccountIdsByPlatform[account.platform];
    }
    const selectedAccountId = state.selectedAccountId === account.id ? account.platform === state.selectedPlatform ? nextVisibleAccountId : selectedAccountIdsByPlatform[state.selectedPlatform] : state.selectedAccountId;
    autoSignalAttachAttempts.current.delete(account.id);
    manuallyClosedAccountIds.current.delete(account.id);
    setAccountLifecycleRevision((value) => value + 1);
    setUnreadCounts((items) => setAccountUnread(items, account.id, 0));
    setAttachedSignalAccountIds((items) => {
      if (!items.has(account.id)) return items;
      const next = new Set(items);
      next.delete(account.id);
      return next;
    });
    await window.desktop.removeAccount(account);
    if (state.selectedAccountId === account.id) {
      setConversationId("");
    }
    await save({
      ...state,
      accounts: accountsLeft,
      selectedAccountId,
      selectedAccountIdsByPlatform,
      accountOrder: { ...state.accountOrder, [account.platform]: order }
    });
    setStatuses((items) => {
      const next = { ...items };
      delete next[account.id];
      return next;
    });
    setAccountSettingsAccountId((current) => current === account.id ? void 0 : current);
  };
  if (startupError) return jsxRuntimeExports.jsxs("div", {className: "loading", role: "alert", children: [
    "工作台加载失败。",
    jsxRuntimeExports.jsx("button", {type: "button", className: "primary-button", onClick: () => {
      if (state) window.location.reload();
      else retryStartup();
    }, children: "重试"})
  ]});
  if (!state) return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "loading", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "spin", size: 18 }),
    "正在加载…"
  ] });
  const platformsWithAccounts = new Set(state.accounts.filter((account) => !isAccountHidden(account)).map((account) => account.platform));
  const visiblePlatformOrder = state.platformOrder;
  const openAppPlatform = async (platform) => {
    if (openingAccountDialog.current) return;
    openingAccountDialog.current = true;
    setNotice(void 0);
    try {
      await selectPlatform(platform);
      setAddOpen(true);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : String(error));
    } finally {
      openingAccountDialog.current = false;
    }
  };
  const closeAddAccount = () => setAddOpen(false);
  const platformUnreadCounts = Object.fromEntries(
    Object.keys(platforms).map((platform) => [platform, 0])
  );
  for (const account of state.accounts) {
    if (isAccountHidden(account)) continue;
    platformUnreadCounts[account.platform] += unreadCounts[account.id] || 0;
  }
  const workspaceTranslationStyle = selectedAccount ? {
    "--bi-talks-translation-color": selectedAccount.translationColor || "#d8ff00",
    "--bi-talks-translation-size": `${selectedAccount.translationSize || 15}px`
  } : void 0;
  const handleAccountAdded = (account) => {
    setStatuses((items) => ({ ...items, [account.id]: `正在启动 ${platforms[account.platform].name}…` }));
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: wallpaper ? "app-shell has-wallpaper" : "app-shell",
    children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        ref: mainPanels,
        className: "main-panels",
        style: {
          gridTemplateColumns: `${railWidth}px 116px minmax(0, 1fr)`,
          gridTemplateRows: "minmax(0, 1fr)"
        },
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("aside", { className: "rail-panel", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "platform-rail", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: `platform-button rail-profile-button ${utilityWorkspace === "profile" ? "utility-active" : ""}`, onClick: () => {
              hideSignalForOverlayUi();
              setNotice(void 0);
              setUtilityWorkspace("profile");
            }, type: "button", title: "AI Chat", "aria-label": "AI Chat", children: /* @__PURE__ */ jsxRuntimeExports.jsx(UserRound, { size: 20 }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "window-drag" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(DndContext, { sensors, collisionDetection: closestCenter, onDragEnd: platformDrop, children: /* @__PURE__ */ jsxRuntimeExports.jsx(SortableContext, { items: visiblePlatformOrder, strategy: verticalListSortingStrategy, children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "platform-list", children: visiblePlatformOrder.map((platform) => {
              return /* @__PURE__ */ jsxRuntimeExports.jsx(SortableItem, { id: platform, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  className: `platform-button ${!utilityWorkspace && state.selectedPlatform === platform ? "active" : ""}`,
                  style: { "--brand": platforms[platform].color },
                  type: "button",
                  title: platforms[platform].name,
                  "aria-label": platforms[platform].name + (platformUnreadCounts[platform] ? "，" + platformUnreadCounts[platform] + " 条未读" : ""),
                  "aria-pressed": !utilityWorkspace && state.selectedPlatform === platform,
                  onClick: () => void (platformsWithAccounts.has(platform) ? selectPlatform(platform) : openAppPlatform(platform)),
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(PlatformIcon, { platform }),
                    !!platformUnreadCounts[platform] && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "unread-badge platform-unread-badge", children: unreadLabel(platformUnreadCounts[platform]) })
                  ]
                }
              ) }, platform);
            }) }) }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rail-bottom", style: { display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }, children: [
      jsxRuntimeExports.jsx("div",{ref:setUpdateButtonHost,className:"update-rail-host"}),
      jsxRuntimeExports.jsxs("button",{className:"platform-button feedback-rail-button",type:"button",title:"反馈大厅",
        "aria-label":"反馈大厅","aria-description":feedbackInbox.unread.count ? feedbackInbox.unread.count+" 条未读消息" : undefined,
        "aria-haspopup":"dialog",onClick:openFeedbackLobby,children:[jsxRuntimeExports.jsx(FeedbackIcon,{}),
          feedbackInbox.unread.count>0 && jsxRuntimeExports.jsx("span",{className:"unread-badge platform-unread-badge feedback-unread-badge",
            "aria-hidden":true,children:unreadLabel(feedbackInbox.unread.count)})]}),
      jsxRuntimeExports.jsx("button",{className:"platform-button wallpaper-button",type:"button",title:"自定义壁纸","aria-label":"自定义壁纸",onClick:()=>{
        hideSignalForOverlayUi();
        setWallpaperOpen(true);
      },children:jsxRuntimeExports.jsx(WallpaperIcon,{})}),
      jsxRuntimeExports.jsx("button", { className: `platform-button ${settingsOpen ? "utility-active" : ""}`, type: "button", title: "设置", "aria-label": "设置", "aria-pressed": settingsOpen, onClick: openSettings, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Settings, { size: 20 }) }) ] })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("aside", { ref: accountPanel, className: "account-panel-shell", style: utilityWorkspace ? { visibility: "hidden" } : void 0, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "account-panel", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(DndContext, { sensors, collisionDetection: closestCenter, onDragEnd: accountDrop, children: /* @__PURE__ */ jsxRuntimeExports.jsx(SortableContext, { items: accounts.map((item) => item.id), strategy: verticalListSortingStrategy, children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "account-list", children: accounts.map((account) => {
              const accountStatus = statuses[account.id];
              const cardStatus = accountStatus ? programNoticeChinese(accountCardStatus(accountStatus),"账号状态暂不可用。") : accountCardStatus(account.identifier || "Ready");
              const phase = account.platform === "signal" ? signalStartupPhase(accountStatus) : "";
              const signalStarting = !!phase && !attachedSignalAccountIds.has(account.id);
              const verification = account.platform === "signal" && signalVerificationStates[account.id]?.status;
              const rowStatus = verification === "waiting" ? "等待网页验证" : verification === "returned" ? "已交回 Signal" : phase ? undefined : cardStatus;
              const accountName = account.label || account.identifier || platforms[account.platform].name;
              return /* @__PURE__ */ jsxRuntimeExports.jsx(SortableItem, { id: account.id, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  className: `account-row ${selectedAccount?.id === account.id ? "active" : ""}${signalStarting ? " signal-account-starting" : ""}`,
                  role: "button",
                  tabIndex: 0,
                  title: verification === "waiting"
                    ? accountName + " · 若浏览器询问，选择打开 Signal 以返回验证结果"
                    : signalStarting ? accountName + " · " + phase : accountName,
                  "aria-description": signalStarting ? phase : undefined,
                  "aria-pressed": selectedAccount?.id === account.id,
                  "aria-keyshortcuts": "Shift+F10",
                  onClick: () => void selectAccount(account),
                  onKeyDown: (event) => {
                    if (event.defaultPrevented || event.nativeEvent.isComposing || event.target !== event.currentTarget) return;
                    if (event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey)) {
                      event.preventDefault();
                      if (!event.repeat) openAccountSettings(event, account);
                    } else if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      if (!event.repeat) void selectAccount(account);
                    }
                  },
                  onContextMenu: (event) => openAccountSettings(event, account),
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "account-avatar", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(PlatformIcon, { platform: account.platform, className: "account-platform-icon" }),
                      !!unreadCounts[account.id] && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "unread-badge account-unread-badge", children: unreadLabel(unreadCounts[account.id]) })
                    ] }),
                    jsxRuntimeExports.jsxs("div", { className: "account-copy has-status", children: [
                      jsxRuntimeExports.jsx("strong", { children: account.label }),
                      jsxRuntimeExports.jsxs("small", { className: "account-row-state", "aria-hidden": !rowStatus, children: [
                        rowStatus?.startsWith("正在") && jsxRuntimeExports.jsx(LoaderCircle, { size: 11, className: "spin zoom-start-spinner" }),
                        rowStatus
                      ] })
                    ] })
                  ]
                }
              ) }, account.id);
            }) }) }) }),
            state.selectedPlatform === "signal" && signalReadyVersion && !signalUpdating && /* @__PURE__ */ jsxRuntimeExports.jsxs("details", {
              className: "account-add-slot",
              style: { display: "block", padding: 6 },
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("summary", {
                  title: "Signal " + signalReadyVersion,
                  style: { cursor: "pointer", color: "var(--finish-text)", fontSize: 12 },
                  children: signalScheduled ? "已安排更新" : "Signal 更新就绪"
                }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { display: "grid", gap: 4, marginTop: 6 }, children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("button", {
                    type: "button", className: "primary-button", disabled: signalPlanBusy,
                    onClick: () => void updateSignalDesktopAction(selectedAccount || accounts[0]), children: "立即更新"
                  }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("button", {
                    type: "button", className: "ghost-button", disabled: signalPlanBusy,
                    onClick: () => void scheduleSignalUpdateAction(), children: signalScheduled ? "取消计划" : "下次启动时更新"
                  })
                ] })
              ]
            }),
            state.selectedPlatform === "signal" && signalRecovery?.current && /* @__PURE__ */ jsxRuntimeExports.jsx("small", {
              className: "account-add-slot", role: "status", style: { padding: 7 },
              title: signalRecovery.current.primaryReady ? "当前账号已恢复" : undefined,
              children: "恢复账号 " + signalRecovery.current.finished + "/" + signalRecovery.current.total
            }),
            state.selectedPlatform === "signal" && !signalRecovery?.current && accounts.filter(account => signalRecovery?.failedIds.includes(account.id)).map(account =>
              /* @__PURE__ */ jsxRuntimeExports.jsx("button", {
                type: "button", className: "ghost-button", style: { margin: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
                title: "重试启动 " + account.label,
                disabled: signalRecovery.retryingIds.includes(account.id),
                onClick: () => void retrySignalRecoveryAction(account), children: "重试 " + account.label
              }, account.id)),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "account-add-slot", children: /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "platform-button account-add-button", onClick: openAddAccount, title: "添加账号", "aria-label": "添加账号", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 16 }) }) })
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: `workspace-panel ${utilityWorkspace ? "utility-workspace-open" : ""}`, children: [
            utilityWorkspace && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "utility-workspace", onScroll: event => saveWorkspaceUiPreference("scroll.utility." + utilityWorkspace, event.currentTarget.scrollTop), children: [
              settingsOpen && /* @__PURE__ */ jsxRuntimeExports.jsx(
                SettingsModal,
                {
                  state,
                  save,
                  onClose: () => setUtilityWorkspace(void 0),
                  onNotice: setNotice
                }
              ),
              utilityWorkspace === "profile" && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "profile-workspace", "aria-label": "个人资料", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "个人资料" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(UserAccountSettings, {})
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "workspace", style: workspaceTranslationStyle, children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref: contentArea, className: "content-area", children: workspaceIsWeb ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref: webSurface, className: "web-surface", children: workspacePreview?.accountId === selectedAccount?.id ? /* @__PURE__ */ jsxRuntimeExports.jsx("img", { className: "workspace-taskbar-preview", src: workspacePreview.dataUrl, alt: "", "aria-hidden": "true", draggable: false }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "web-loading", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { size: 18 }),
              "正在加载账号页面…"
            ] }) }) : workspaceIsSignalDesktop ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { ref: signalSurface, className: `signal-desktop-surface ${selectedSignalLooksReady ? "attached" : ""}`, children: [
              (settingsOpen || addOpen || confirmCloseOpen || updateDialogOpen || !!accountSettingsAccountId || !!confirmRemove) && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "signal-settings-blackout", "aria-hidden": "true" }),
              workspacePreview?.accountId === selectedAccount?.id && /* @__PURE__ */ jsxRuntimeExports.jsx("img", { className: "workspace-taskbar-preview", src: workspacePreview.dataUrl, alt: "", "aria-hidden": "true", draggable: false }),
              !selectedSignalLooksReady && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `signal-desktop-card${signalDesktopSupported ? " signal-startup-card" : ""}`, children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(PlatformIcon, { platform: "signal", className: "account-platform-icon" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: signalDesktopSupported ? signalStartupHeading : "Signal 集成组件不可用" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: signalDesktopSupported ? (selectedAccount?.label || "正在打开当前账号") : "Signal 托管窗口需要安装包内附带的 Windows 集成组件。" }),
                signalDesktopSupported && !signalStartupBlocked && /* @__PURE__ */ jsxRuntimeExports.jsx("div", {
                  className: "signal-startup-track", role: "progressbar", "aria-label": signalStartupHeading
                }),
                signalDesktopSupported && selectedAccount && /启动失败/.test(selectedSignalStatus) &&
                  jsxRuntimeExports.jsx("button", {
                    type: "button", className: "ghost-button",
                    onClick: () => void startAccountAction(selectedAccount).catch(error => setNotice(String(error.message || error))),
                    children: "重试"
                  })
              ] })
            ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "chat-workspace no-account", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "message-list", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "conversation-empty", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(MessagesSquare, { size: 42 }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: platforms[state.selectedPlatform].name }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "点击账号栏底部的「＋」添加账号。" })
            ] }) }) }) }) })
          ] })
        ]
      }
    ),
    addOpen && /* @__PURE__ */ jsxRuntimeExports.jsx(AddAccount, { state, save, onClose: closeAddAccount, onAdded: handleAccountAdded }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      UpdateCheckButton,
      {
        buttonHost: updateButtonHost,
        onNotice: setNotice,
        onDialogOpenChange: (open) => {
          if (open) hideSignalForOverlayUi();
          setUpdateDialogOpen(open);
        }
      }
    ),
    jsxRuntimeExports.jsx(FeedbackLobby,{open:feedbackOpen,inbox:feedbackInbox,jumpRequest:feedbackJump,onClose:()=>setFeedbackOpen(false)}),
    wallpaperOpen && jsxRuntimeExports.jsx(WallpaperSettings,{
      current:wallpaper,onSaved:setWallpaper,onClose:()=>setWallpaperOpen(false),platform:state.selectedPlatform,accounts:state.accounts
    }),
    accountSettingsAccount && /* @__PURE__ */ jsxRuntimeExports.jsx(
      AccountSettingsModal,
      {
        account: accountSettingsAccount,
        signalUpdating,
        signalUpdateCheck,
        onCancel: () => setAccountSettingsAccountId(void 0),
        onSave: (values) => saveAccountSettings(accountSettingsAccount.id, values),
        onToggleTranslation: (enabled) => toggleAccountTranslation(accountSettingsAccount.id, enabled),
        onStart: () => startAccountAction(accountSettingsAccount),
        onRefresh: () => refreshAccountAction(accountSettingsAccount),
        onUpdateSignal: () => updateSignalDesktopAction(accountSettingsAccount),
        onCloseAccount: () => closeAccountAction(accountSettingsAccount),
        onRemove: () => {
          setAccountSettingsAccountId(void 0);
          setConfirmRemove(accountSettingsAccount);
        }
      },
      accountSettingsAccount.id
    ),
    confirmRemove && /* @__PURE__ */ jsxRuntimeExports.jsx(
      ConfirmRemoveAccount,
      {
        account: confirmRemove,
        onCancel: () => setConfirmRemove(void 0),
        onConfirm: async () => {
          try {
            await removeAccount(confirmRemove);
            setConfirmRemove(void 0);
          } catch (error) {
            setNotice(error instanceof Error ? error.message : String(error));
          }
        }
      }
    ),
    confirmCloseOpen && /* @__PURE__ */ jsxRuntimeExports.jsx(
      ConfirmCloseApplication,
      {
        onCancel: () => setConfirmCloseOpen(false),
        onConfirm: () => window.desktop.confirmClose()
      }
    )
  ] });
}
function AddAccount({ state, save, onClose, onAdded }) {
  const platform = state.selectedPlatform;
  const [label, setLabel] = reactExports.useState("");
  const [submitting, setSubmitting] = reactExports.useState(false);
  const [error, setError] = reactExports.useState("");
  const platformName = platforms[platform].name;
  const accountNameKey = (value) => value.trim().normalize("NFKC").toLocaleLowerCase();
  const submit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const trimmedLabel = label.trim() || platformName;
      if ((platform === "telegram" || platform === "whatsapp") && label.trim()) {
        const existing = state.accounts.find((item) => item.platform === platform && accountNameKey(item.label) === accountNameKey(label));
        if (existing) {
          const hidden = !existing.hidden;
          const updatedAccount = { ...existing, hidden };
          const accounts = state.accounts.map((item) => item.id === existing.id ? updatedAccount : item);
          const nextVisibleAccountId = state.accountOrder[platform].find((id) => {
            const candidate = accounts.find((item) => item.id === id);
            return candidate?.platform === platform && !isAccountHidden(candidate);
          });
          const hidesSelectedAccount = hidden && state.selectedPlatform === platform && state.selectedAccountId === existing.id;
          const selectedAccountId = hidden ? hidesSelectedAccount ? nextVisibleAccountId : state.selectedAccountId : existing.id;
          const selectedAccountIdsByPlatform = { ...state.selectedAccountIdsByPlatform };
          if (selectedAccountId) selectedAccountIdsByPlatform[platform] = selectedAccountId;
          else delete selectedAccountIdsByPlatform[platform];
          await save({
            ...state,
            selectedPlatform: platform,
            selectedAccountId,
            selectedAccountIdsByPlatform,
            accounts
          });
          setSubmitting(false);
          onClose();
          return;
        }
      }
      const account = {
        id: crypto.randomUUID(),
        platform,
        label: trimmedLabel,
        createdAt: Date.now(),
        zoom: 100,
        translationEnabled: true,
        translationSize: 15,
        translationColor: "#d8ff00"
      };
      await save({
        ...state,
        selectedPlatform: platform,
        selectedAccountId: account.id,
        selectedAccountIdsByPlatform: {
          ...state.selectedAccountIdsByPlatform,
          [platform]: account.id
        },
        accounts: [...state.accounts, account],
        accountOrder: {
          ...state.accountOrder,
          [platform]: [...state.accountOrder[platform] || [], account.id]
        }
      });
      onAdded?.(account);
      setSubmitting(false);
      onClose();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : String(submitError));
      setSubmitting(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Modal, { title: `添加 ${platformName} 账号`, onClose: submitting ? () => void 0 : onClose, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "form-stack",
      onKeyDown: (event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          if (!submitting) onClose();
          return;
        }

      },
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { children: [
          "显示名称",
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { autoFocus: true, value: label, onChange: (event) => setLabel(event.target.value), placeholder: `${platformName} 账号` })
        ] }),
        platform === "googlevoice" && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "google-voice-add-note", children: "输入账号密码后请刷新账号以便使用" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "modal-actions", children: [
          error && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "form-error", children: programNoticeChinese(error,"账号操作未完成，请重试。") }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "ghost-button", type: "button", disabled: submitting, onClick: onClose, children: "取消" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "primary-button", type: "button", disabled: submitting, onClick: () => void submit(), children: submitting ? "正在保存…" : "添加" })
        ] })
      ]
    }
  ) });
}

function AccountSettingsModal({
  account,
  signalUpdating,
  signalUpdateCheck,
  onCancel,
  onSave,
  onToggleTranslation,
  onStart,
  onRefresh,
  onUpdateSignal,
  onCloseAccount,
  onRemove
}) {
  const [label, setLabel] = reactExports.useState(account.label);
  const [zoom, setZoom] = reactExports.useState(account.zoom || 100);
  const [translationEnabled, setTranslationEnabled] = reactExports.useState(account.translationEnabled !== false);
  const [translationSize, setTranslationSize] = reactExports.useState(account.translationSize || 15);
  const [translationColor, setTranslationColor] = reactExports.useState(account.translationColor || "#d8ff00");
  const [saving, setSaving] = reactExports.useState(false);
  const [runningAction, setRunningAction] = reactExports.useState();
  const [error, setError] = reactExports.useState("");
  const trimmedLabel = label.trim();
  const controlsDisabled = saving || !!runningAction;
  const submitInFlight = reactExports.useRef(false);
  const enterArmed = reactExports.useRef(false);
  const submit = async () => {
    if (controlsDisabled || submitInFlight.current) return;
    if (!trimmedLabel) {
      setError("账号名称不能为空");
      return;
    }
    submitInFlight.current = true;
    setSaving(true);
    setError("");
    try {
      await onSave({ label: trimmedLabel, zoom, translationEnabled, translationSize, translationColor });
    } catch (saveError) {
      submitInFlight.current = false;
      setError(saveError instanceof Error ? saveError.message : String(saveError));
      setSaving(false);
    }
  };
  const signalEnter = account.platform === "signal" ? {
    onKeyDown: (event) => {
      if (event.key !== "Enter" || event.nativeEvent.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      if (!event.repeat) enterArmed.current = true;
    },
    onKeyUp: (event) => {
      if (event.key !== "Enter") return;
      const submitNow = enterArmed.current;
      enterArmed.current = false;
      if (!submitNow || event.nativeEvent.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      void submit();
    },
    onBlur: () => { enterArmed.current = false; }
  } : {};
  const runAction = async (name, action) => {
    if (controlsDisabled) return;
    setRunningAction(name);
    setError("");
    try {
      await action();
      onCancel();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : String(actionError));
      setRunningAction(void 0);
    }
  };
  const actionIcon = (name, icon) => runningAction === name ? /* @__PURE__ */ jsxRuntimeExports.jsx(LoaderCircle, { className: "spin", size: 15 }) : icon;
  const sections = [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "account-settings-heading", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(PlatformIcon, { platform: account.platform, className: "account-platform-icon" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: account.label }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("small", { children: [
          platforms[account.platform].name,
          account.identifier ? ` · ${account.identifier}` : ""
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "settings-section", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { children: [
      "账号名称",
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          autoFocus: true,
          value: label,
          maxLength: 64,
          disabled: controlsDisabled,
          ...signalEnter,
          onChange: (event) => {
            setLabel(event.target.value);
            if (error) setError("");
          }
        }
      )
    ] }) }),
    webPlatforms.has(account.platform) && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "settings-section account-settings-range", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(ZoomIn, { size: 14 }),
        "网页缩放 ",
        zoom,
        "%"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          type: "range",
          min: 40,
          max: 160,
          step: 5,
          value: zoom,
          disabled: controlsDisabled,
          onChange: (event) => setZoom(Number(event.currentTarget.value))
        }
      )
    ] }) }),
    translationPreferencePlatforms.has(account.platform) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "settings-section account-translation-settings", children: [
      translationTogglePlatforms.has(account.platform) && /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "switch-row", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "checkbox",
            checked: translationEnabled,
            disabled: controlsDisabled,
            onChange: async (event) => {const enabled=event.currentTarget.checked,previous=translationEnabled;setTranslationEnabled(enabled);setSaving(true);setError('');try{await onToggleTranslation(enabled);}catch(error){setTranslationEnabled(previous);setError(error instanceof Error?error.message:String(error));}finally{setSaving(false);}}
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "switch-control", "aria-hidden": "true" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Languages, { size: 14 }),
          "翻译总开关（立即生效）"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "account-settings-range", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Type, { size: 14 }),
          "译文大小 ",
          translationSize,
          " 像素"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "range",
            min: 10,
            max: 24,
            step: 1,
            value: translationSize,
            disabled: controlsDisabled,
            onChange: (event) => setTranslationSize(Number(event.currentTarget.value))
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "account-color-setting", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Palette, { size: 14 }),
          "译文颜色"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "translation-color-grid", children: translationColors.map((color) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            className: `translation-color-dot ${translationColor === color.value ? "active" : ""}`,
            style: { "--swatch": color.value },
            title: color.label,
            "aria-label": color.label,
            disabled: controlsDisabled,
            onClick: () => setTranslationColor(color.value)
          },
          color.value
        )) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "settings-section account-lifecycle-section", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "账号操作" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "以下操作只作用于当前账号。" }),
        account.platform === "signal" && signalUpdateCheck && /* @__PURE__ */ jsxRuntimeExports.jsx("p", {
          role: "status",
          children: new Date(signalUpdateCheck.checkedAt).toLocaleString("zh-CN") + " · " + signalUpdateCheck.label
        })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "account-action-grid", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", disabled: controlsDisabled, onClick: () => void runAction("start", onStart), children: [
          actionIcon("start", /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { size: 15 })),
          "启动账号"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", disabled: controlsDisabled, onClick: () => void runAction("refresh", onRefresh), children: [
          actionIcon("refresh", /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCw, { size: 15 })),
          "刷新账号"
        ] }),
        account.platform === "signal" && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", disabled: controlsDisabled || signalUpdating, onClick: () => void runAction("update", onUpdateSignal), children: [
          actionIcon("update", /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { size: 15 })),
          "更新 Signal"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "danger-account-action", type: "button", disabled: controlsDisabled, onClick: () => void runAction("close", onCloseAccount), children: [
          actionIcon("close", /* @__PURE__ */ jsxRuntimeExports.jsx(Power, { size: 15 })),
          "关闭账号"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "danger-account-action", type: "button", disabled: controlsDisabled, onClick: onRemove, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { size: 15 }),
          "删除账号"
        ] })
      ] })
    ] }),
  ];
  return jsxRuntimeExports.jsx(Modal, {
    title: "账号设置", onClose: controlsDisabled ? () => void 0 : onCancel,
    children: jsxRuntimeExports.jsxs("div", { className: "form-stack account-settings-form", children: [
    ...sections,
    error && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "notice", children: programNoticeChinese(error,"账号操作未完成，请重试。") }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "modal-actions", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "ghost-button", type: "button", disabled: controlsDisabled, onClick: onCancel, children: "取消" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "primary-button", type: "button", disabled: controlsDisabled || !trimmedLabel, ...signalEnter, onClick: () => void submit(), children: saving ? "保存中..." : "保存" })
    ] })
  ] }) });
}
function ConfirmRemoveAccount({ account, onCancel, onConfirm }) {
  const [removing, setRemoving] = reactExports.useState(false);
  const confirm = async () => {
    setRemoving(true);
    try {
      await onConfirm();
    } finally {
      setRemoving(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Modal, { title: "删除账号", onClose: removing ? () => void 0 : onCancel, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-stack", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "confirm-copy", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { children: [
        "确定删除 ",
        account.label,
        " 吗？"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "此操作将从 法的超级翻译器 中删除该账号，且无法撤销。" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "modal-actions", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "ghost-button", type: "button", disabled: removing, onClick: onCancel, children: "取消" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "danger-button", type: "button", disabled: removing, onClick: () => void confirm(), children: removing ? "正在删除…" : "删除" })
    ] })
  ] }) });
}
function ConfirmCloseApplication({ onCancel, onConfirm }) {
  const [closing, setClosing] = reactExports.useState(false);
  const confirm = async () => {
    if (closing) return;
    setClosing(true);
    try {
      await onConfirm();
    } catch {
      setClosing(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Modal, { title: "关闭 法的超级翻译器", onClose: closing ? () => void 0 : onCancel, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-stack close-confirm-content", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "close-confirm-symbol", "aria-hidden": "true", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Power, { size: 24 }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "confirm-copy close-confirm-copy", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "确定要关闭软件吗？" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "关闭后，当前运行的账号窗口也会安全退出。" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "modal-actions", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "ghost-button", type: "button", disabled: closing, onClick: onCancel, children: "取消" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "danger-button", type: "button", disabled: closing, onClick: () => void confirm(), children: closing ? "正在关闭..." : "确认关闭" })
    ] })
  ] }) });
}
function KeyConfigurationStatus({ saved, message }) {
  const isStatus = !message || message === "已配置" || message === "尚未配置 API Key。";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { role: "status", className: isStatus ? "key-configuration-status" : void 0, children: [
    isStatus && /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: saved ? "configured" : "unconfigured" }),
    programNoticeChinese(message,"DeepL 操作未完成，请重试。") || (saved ? "已配置" : "尚未配置 API 密钥。")
  ] });
}
function DeepLKeySettings() {
  const [key, setKey] = reactExports.useState("");
  const [status, setStatus] = reactExports.useState({ saved: false });
  const [busy, setBusy] = reactExports.useState(true);
  const [message, setMessage] = reactExports.useState("");
  reactExports.useEffect(() => {
    let active = true;
    window.desktop.deepLKeyStatus().then((value) => {
      if (active) setStatus(value);
    }).catch((error) => {
      if (active) setMessage(error instanceof Error ? error.message : "无法读取 DeepL API Key 状态。");
    }).finally(() => {
      if (active) setBusy(false);
    });
    return () => {
      active = false;
    };
  }, []);
  const save = async () => {
    setBusy(true);
    setMessage("正在验证 DeepL API Key…");
    try {
      const next = await window.desktop.saveDeepLKey(key);
      setStatus(next);
      setKey("");
      const usage=next.usage;
      setMessage(usage ? "密钥已验证 · 已用 " + usage.count.toLocaleString() + " 字符 · 剩余 " + usage.remaining.toLocaleString() + " 字符" : "密钥已验证");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "DeepL API Key 保存失败。");
    } finally {
      setBusy(false);
    }
  };
  const test = async () => {
    setBusy(true);
    setMessage("正在试译…");
    try { setStatus(await window.desktop.testDeepLKey()); setMessage("试译通过"); }
    catch (error) { setMessage(error instanceof Error ? error.message : "试译失败。"); }
    finally { setBusy(false); }
  };
  const clear = async () => {
    setBusy(true);
    try {
      setStatus(await window.desktop.clearDeepLKey());
      setKey("");
      setMessage("尚未配置 API Key。");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "DeepL API Key 清除失败。");
    } finally {
      setBusy(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "settings-section", "aria-label": "DeepL API Key", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "DeepL API Key" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
        "兼容 DeepL API Free 与 Pro，",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "translation-only-note", children: "仅供翻译服务。" }),
        "Key 将安全加密。"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "form-field", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "API Key" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "password", autoComplete: "off", spellCheck: false, value: key, disabled: busy, placeholder: status.saved ? status.masked || "已配置" : "输入 DeepL API Key", onChange: (event) => setKey(event.target.value) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-actions", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "primary-button key-action-button", type: "button", disabled: busy || (!key.trim() && !status.saved), onClick: () => void save(), children: busy ? "处理中…" : key.trim() ? "验证并保存" : "刷新额度" }),
      jsxRuntimeExports.jsx("button", {className: "ghost-button key-action-button", type: "button", disabled: busy || !!key.trim() || !status.saved || status.phase === "quota", onClick: () => void test(), children: "试译"}),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "ghost-button key-action-button", type: "button", disabled: busy || !status.saved, onClick: () => void clear(), children: "清除Key" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(KeyConfigurationStatus, { saved: status.saved, message: message || (status.usage ? "剩余 " + status.usage.remaining.toLocaleString() + " 字符" : "") })
  ] });
}
function SettingsModal({ save, onClose, onNotice }) {
  const persistSettings = async () => {
    const latestState = await window.desktop.getState();
    await save({ ...latestState, settings: { ...latestState.settings, themeMode: "dark" } });
  };
  const submit = () => {
    const request = persistSettings();
    onClose();
    void request.then(() => onNotice("设置已保存。")).catch((error) => onNotice(error instanceof Error ? error.message : "设置保存失败。"));
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "settings-workspace", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { tabIndex:-1, children: "设置" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-stack", children: [
      jsxRuntimeExports.jsx(DeepLKeySettings, {}),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "modal-actions settings-modal-actions", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "settings-modal-save-actions", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "ghost-button", onClick: onClose, children: "取消" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "primary-button", onClick: submit, children: "保存" })
        ] })
      ] })
    ] })
  ] });
}
function PressRevealPassword(props) {
  const [revealed, setRevealed] = reactExports.useState(false);
  reactExports.useEffect(() => {
    const hide2 = () => setRevealed(false);
    window.addEventListener("blur", hide2);
    document.addEventListener("visibilitychange", hide2);
    return () => {
      window.removeEventListener("blur", hide2);
      document.removeEventListener("visibilitychange", hide2);
    };
  }, []);
  const reveal = (event) => {
    event.preventDefault();
    setRevealed(true);
  };
  const hide = () => setRevealed(false);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "password-input-wrap", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("input", { ...props, type: revealed ? "text" : "password" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        className: "password-reveal-button",
        "aria-label": "按住显示密码",
        title: "按住显示密码",
        disabled: props.disabled,
        onPointerDown: reveal,
        onPointerUp: hide,
        onPointerCancel: hide,
        onPointerLeave: hide,
        onBlur: hide,
        onKeyDown: event => { if (event.key === " " || event.key === "Enter") reveal(event); },
        onKeyUp: event => { if (event.key === " " || event.key === "Enter") {event.preventDefault();hide();} },
        onContextMenu: (event) => event.preventDefault(),
        children: revealed ? /* @__PURE__ */ jsxRuntimeExports.jsx(EyeOff, { size: 18 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { size: 18 })
      }
    )
  ] });
}
function UserRegistration({ onBack }) {
  const [email, setEmail] = reactExports.useState("");
  const [password, setPassword] = reactExports.useState("");
  const [confirmation, setConfirmation] = reactExports.useState("");
  const [code, setCode] = reactExports.useState("");
  const [sent, setSent] = reactExports.useState(false);
  const [busy, setBusy] = reactExports.useState(false);
  const [remaining, setRemaining] = reactExports.useState(0);
  const [message, setMessage] = reactExports.useState("");
  const [messageIsError, setMessageIsError] = reactExports.useState(false);
  reactExports.useEffect(() => {
    if (!remaining) return;
    const timer = setTimeout(() => setRemaining((value) => Math.max(0, value - 1)), 1e3);
    return () => clearTimeout(timer);
  }, [remaining]);
  const action = async (fn) => {
    if (busy) return;
    setBusy(true);
    setMessage("");
    setMessageIsError(false);
    try {
      await fn();
    } catch (error) {
      setMessageIsError(true);
      setMessage(error instanceof Error ? error.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, "") : "操作未完成，请重试。");
    } finally {
      setBusy(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { className: "user-password-form", onSubmit: (event) => {
    event.preventDefault();
    void action(async () => {
      if (sent) {
        await window.desktop.userAccountVerifyRegistration(email, code);
        setCode("");
        return;
      }
      if (password !== confirmation) throw Error("两次输入的密码不一致。");
      await window.desktop.userAccountRegister(email, password);
      setPassword("");
      setConfirmation("");
      setSent(true);
      setRemaining(60);
      setMessage("请输入邮件中的 6 位验证码以完成注册。未收到邮件？请检查垃圾邮件，或在倒计时结束后重新发送。");
    });
  }, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "register-email", children: "账号邮箱" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("input", { id: "register-email", type: "email", autoComplete: "email", required: true, maxLength: 320, value: email, disabled: busy || sent, onChange: (event) => setEmail(event.target.value) }),
    !sent ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "register-password", children: "设置密码" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(PressRevealPassword, { id: "register-password", autoComplete: "new-password", minLength: 8, maxLength: 4096, required: true, placeholder: "至少 8 位", value: password, disabled: busy, onChange: (event) => setPassword(event.target.value) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "register-confirm", children: "确认密码" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(PressRevealPassword, { id: "register-confirm", autoComplete: "new-password", minLength: 8, maxLength: 4096, required: true, value: confirmation, disabled: busy, onChange: (event) => setConfirmation(event.target.value) })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "register-code", children: "邮箱验证码" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("input", { id: "register-code", type: "text", inputMode: "numeric", autoComplete: "one-time-code", pattern: "[0-9]{6}", maxLength: 6, required: true, placeholder: "输入 6 位数字验证码", value: code, disabled: busy, onChange: (event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "ghost-button", disabled: busy || remaining > 0, onClick: () => void action(async () => {
        await window.desktop.userAccountResendRegistration(email);
        setRemaining(60);
        setMessage("已请求重新发送，请检查邮箱。");
      }), children: remaining ? remaining + " 秒后重新发送" : "重新发送验证码" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "submit", className: "primary-button", disabled: busy, children: busy ? "正在处理…" : sent ? "验证并登录" : "发送注册验证码" }),
    message && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { role: messageIsError ? "alert" : "status", className: messageIsError ? void 0 : "user-registration-notice", children: message }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "ghost-button", disabled: busy, onClick: onBack, children: "返回登录" })
  ] });
}
const appLogo = "" + new URL("app-BzMzvvNC.png", import.meta.url).href;
function UserAccountGate() {
  const [state, setState] = reactExports.useState({ status: "checking" });
  const [registering, setRegistering] = reactExports.useState(false);
  const [email, setEmail] = reactExports.useState("");
  const [password, setPassword] = reactExports.useState("");
  const [passwordBusy, setPasswordBusy] = reactExports.useState(false);
  const [passwordError, setPasswordError] = reactExports.useState("");
  const loginBusy = passwordBusy || state.status === "checking" || state.status === "signing-in";
  reactExports.useEffect(() => {
    let active = true;
    const update = async () => {
      try {
        const next = await window.desktop.userAccountStatus();
        if (active) setState(next);
      } catch {
        if (active) setState({ status: "offline", message: "无法连接用户服务，请重试。" });
      }
    };
    const unsubscribe = window.desktop.onUserAccountChanged(() => {
      void update();
    });
    void update();
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);
  reactExports.useEffect(() => {
    if (state.status === "signed-in") return;
    return window.desktop.onCloseRequested(() => {
      void window.desktop.confirmClose();
    });
  }, [state.status]);
  if (state.status === "signed-in" && state.user) return /* @__PURE__ */ jsxRuntimeExports.jsx(App, {});
  return /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "user-login-page", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "user-login-card", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("img", { className: "user-login-brand user-login-logo", src: appLogo, alt: "法的超级翻译器 Logo" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { children: "法的超级翻译器" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "user-login-subtitle", children: registering ? "创建账号" : "登录你的账号" }),
    registering ? /* @__PURE__ */ jsxRuntimeExports.jsx(UserRegistration, { onBack: () => setRegistering(false) }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { className: "user-password-form", onSubmit: async (event) => {
        event.preventDefault();
        if (passwordBusy) return;
        setPasswordBusy(true);
        setPasswordError("");
        try {
          await window.desktop.userAccountPasswordLogin(email, password);
        } catch {
          setPasswordError("登录未完成，请检查输入后重试。");
        } finally {
          setPassword("");
          setPasswordBusy(false);
        }
      }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "user-email", children: "邮箱" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { id: "user-email", type: "email", autoComplete: "username", required: true, maxLength: 320, value: email, disabled: loginBusy, onChange: (event) => setEmail(event.target.value) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "user-password", children: "密码" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(PressRevealPassword, { id: "user-password", autoComplete: "current-password", required: true, maxLength: 4096, value: password, disabled: loginBusy, onChange: (event) => setPassword(event.target.value) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "primary-button", type: "submit", disabled: loginBusy || !email.trim() || !password, children: passwordBusy ? "正在登录…" : "登录" }),
        passwordError && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { role: "alert", children: passwordError })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "user-register-link", disabled: loginBusy, onClick: () => {
        setPassword("");
        setRegistering(true);
      }, children: "创建账号" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "user-login-divider", children: "或" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(UserAccountSettings, {})
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "user-login-footer", children: "安全登录 · 法的超级翻译器" })
  ] }) });
}
ReactDOM.createRoot(document.getElementById("root")).render(/* @__PURE__ */ jsxRuntimeExports.jsx(App, {}));

function installAccountWidthResize() {
  if(window.__biAccountWidthResize)return;
  const key='bi-talks-account-width-v1',clamp=v=>Math.max(100,Math.min(400,Math.round(v)));
  let saved;try{saved=Number(localStorage.getItem(key));}catch{}
  let width=Number.isFinite(saved)&&saved>=100?clamp(saved):116,drag,frame,panel,grid,rail;
  const style=document.createElement('style');style.id='bi-account-width-style';style.textContent=`#root .main-panels{grid-template-columns:var(--bi-resize-rail,56px) var(--bi-account-width,116px) minmax(0,1fr)!important}#root .account-panel-shell{width:var(--bi-account-width,116px)!important;max-width:var(--bi-account-width,116px)!important}#bi-account-width-handle{position:fixed;width:6px;z-index:100;cursor:col-resize;touch-action:none;-webkit-app-region:no-drag;background:transparent;outline:none}#bi-account-width-handle:hover,#bi-account-width-handle:focus-visible,#bi-account-width-handle[data-dragging]{background:#4d8cff}body.bi-account-width-dragging{cursor:col-resize;user-select:none}`;
  document.head.append(style);
  const handle=document.createElement('div');handle.id='bi-account-width-handle';handle.tabIndex=0;handle.setAttribute('role','separator');handle.setAttribute('aria-label','调整账号栏宽度');handle.setAttribute('aria-orientation','vertical');handle.setAttribute('aria-valuemin','100');handle.setAttribute('aria-valuemax','400');handle.title='拖动调整账号栏宽度（100～400 px）';document.body.append(handle);
  const set=v=>{width=clamp(v);document.documentElement.style.setProperty('--bi-account-width',width+'px');handle.setAttribute('aria-valuenow',String(width));};
  const save=()=>{try{localStorage.setItem(key,String(width));}catch{}};
  const position=()=>{frame=undefined;if(!panel?.isConnected){handle.hidden=true;return;}const r=panel.getBoundingClientRect();handle.hidden=!r.width||getComputedStyle(panel).visibility==='hidden';handle.style.left=(r.right-3)+'px';handle.style.top=r.top+'px';handle.style.height=r.height+'px';if(rail?.isConnected){const w=rail.getBoundingClientRect().width;const value=w+'px';if(document.documentElement.style.getPropertyValue('--bi-resize-rail')!==value)document.documentElement.style.setProperty('--bi-resize-rail',value);}};
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(position);};
  const finish=()=>{if(!drag)return;drag=undefined;handle.removeAttribute('data-dragging');document.body.classList.remove('bi-account-width-dragging');save();schedule();};
  handle.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();drag={id:e.pointerId,x:e.clientX,width};handle.setPointerCapture(e.pointerId);handle.setAttribute('data-dragging','');document.body.classList.add('bi-account-width-dragging');});
  handle.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id){set(drag.width+e.clientX-drag.x);schedule();}});
  handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);handle.addEventListener('lostpointercapture',finish);window.addEventListener('blur',finish);
  handle.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();set(e.key==='Home'?100:e.key==='End'?400:width+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?20:5));save();schedule();});
  const resize=new ResizeObserver(schedule);
  const bind=()=>{const next=document.querySelector('#root .account-panel-shell');if(next!==panel){resize.disconnect();panel=next;grid=document.querySelector('#root .main-panels');rail=document.querySelector('#root .rail-panel');for(const node of [panel,grid,rail])if(node)resize.observe(node);}schedule();};
  const observer=new MutationObserver(bind);observer.observe(document.getElementById('root')||document.body,{childList:true,subtree:true});window.addEventListener('resize',schedule);set(width);bind();
  window.__biAccountWidthResize={get width(){return width},setWidth(v){set(v);save();schedule();},version:1};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installAccountWidthResize,{once:true});else installAccountWidthResize();


(()=>{window.__biAIChatModernDispose?.();const b=document.querySelector('.rail-profile-button');if(b?.classList.contains('utility-active'))document.querySelector('.rail-settings-button')?.click();const apply=()=>{document.querySelector('.rail-profile-button')?.remove();document.querySelector('.profile-workspace')?.remove();};apply();new MutationObserver(apply).observe(document.getElementById('root'),{childList:true,subtree:true});})()
function installBiTalksEnterConfirm(){
 const slot='__biTalksEnterConfirm';window[slot]?.destroy();
 let composing=false,lastComposition=0;const locks=new WeakMap();
 const compositionStart=()=>{composing=true},compositionEnd=()=>{composing=false;lastComposition=Date.now()};
 const handler=event=>{
  if(event.key!=='Enter'||event.defaultPrevented||event.isComposing||event.keyCode===229||composing||Date.now()-lastComposition<120)return;
  const target=event.target;if(!(target instanceof Element))return;
  const modals=[...document.querySelectorAll('.modal-backdrop .modal')].filter(n=>n.getClientRects().length);
  const top=modals.at(-1),root=top||target.closest('.settings-workspace');if(!root||top&&!top.contains(target))return;
  const title=root.querySelector('.modal-title h2')?.textContent||'';
  if(/删除|清空|关闭|重置|在线补丁|更新/.test(title))return;
  // Respect native buttons, links and selection widgets; never redirect their Enter action.
  if(target.closest('button,a,[role=button],[role=switch],[role=combobox],select'))return;
  if(event.altKey||event.metaKey)return;
  const multiline=target.closest('textarea,[contenteditable=true],[role=textbox][aria-multiline=true]');
  if(multiline&&!event.ctrlKey)return;
  if(!multiline&&(event.ctrlKey||event.shiftKey))return;
  if(target.matches('input')&&!['text','password','email','search','url','tel','number',''].includes(target.type))return;
  if(target.closest('form'))return; // Native forms already have their own submit handling.
  const section=target.closest('.settings-section');
  let button=section?.querySelector('button.key-action-button.primary-button');
  if(!button)button=[...root.querySelectorAll('.modal-actions button.primary-button')].find(n=>/^(添加|保存|确认|确定)$/.test(n.textContent.trim()));
  if(!button)return;
  if(button.disabled||button.getAttribute('aria-disabled')==='true'){event.preventDefault();event.stopImmediatePropagation();return;}
  event.preventDefault();event.stopImmediatePropagation();
  if(event.repeat||Date.now()-(locks.get(button)||0)<500)return;
  locks.set(button,Date.now());button.click();
 };
 document.addEventListener('compositionstart',compositionStart,true);document.addEventListener('compositionend',compositionEnd,true);document.addEventListener('keydown',handler,true);
 window[slot]={version:1,destroy(){document.removeEventListener('compositionstart',compositionStart,true);document.removeEventListener('compositionend',compositionEnd,true);document.removeEventListener('keydown',handler,true);delete window[slot]}};
}
installBiTalksEnterConfirm();

