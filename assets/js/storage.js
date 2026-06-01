window.FactoryOS = window.FactoryOS || {};
(function (app) {
  var STORAGE_KEY = 'corelytic-factoryos-state';

  function clone(value) { if (typeof structuredClone === 'function') return structuredClone(value); return JSON.parse(JSON.stringify(value)); }
  function isObject(value) { return value && typeof value === 'object' && !Array.isArray(value); }

  function mergeWithSeed(seedValue, incomingValue) {
    if (Array.isArray(seedValue)) return Array.isArray(incomingValue) ? incomingValue : clone(seedValue);
    if (isObject(seedValue)) {
      var merged = {};
      var source = isObject(incomingValue) ? incomingValue : {};
      Object.keys(seedValue).forEach(function (key) { merged[key] = mergeWithSeed(seedValue[key], source[key]); });
      Object.keys(source).forEach(function (key) { if (!Object.prototype.hasOwnProperty.call(merged, key)) merged[key] = source[key]; });
      return merged;
    }
    return incomingValue === undefined || incomingValue === null ? seedValue : incomingValue;
  }

  function validateState(candidate) {
    return isObject(candidate) && isObject(candidate.meta) && isObject(candidate.settings) && isObject(candidate.ui) && Array.isArray(candidate.orders);
  }

  function normalizeState(candidate) {
    if (!isObject(candidate)) throw new Error('INVALID_STATE_PAYLOAD');
    var seed = app.createSeedState();
    var merged = mergeWithSeed(seed, candidate);
    if (!validateState(merged)) throw new Error('INVALID_STATE_SHAPE');
    return merged;
  }

  function saveState(state) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; } catch (error) { console.error('Corelytic FactoryOS save failed', error); return false; } }
  function loadState() { try { var raw = localStorage.getItem(STORAGE_KEY); if (!raw) return null; return normalizeState(JSON.parse(raw)); } catch (error) { console.warn('Corelytic FactoryOS load fallback triggered', error); try { localStorage.removeItem(STORAGE_KEY); } catch (cleanupError) {} return null; } }
  function exportState(state) { return JSON.stringify(normalizeState(state), null, 2); }
  function importState(payload) { var parsed; try { parsed = typeof payload === 'string' ? JSON.parse(payload) : payload; } catch (error) { throw new Error('INVALID_JSON'); } var normalized = normalizeState(parsed); saveState(normalized); return clone(normalized); }
  function resetState() { var fresh = app.createSeedState(); saveState(fresh); return clone(fresh); }

  app.storage = { key: STORAGE_KEY, clone: clone, loadState: loadState, saveState: saveState, exportState: exportState, importState: importState, resetState: resetState, validateState: validateState, normalizeState: normalizeState };
})(window.FactoryOS);
