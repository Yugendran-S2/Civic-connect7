import React from 'react';
import { INDIA_STATES, getCitiesForState } from '../../data/india-states-cities';

export default function StateCitySelect({
  state,
  city,
  onChange,
  required = true,
  disabled = false,
  stateLabel = 'State',
  cityLabel  = 'City',
}) {
  const cities = getCitiesForState(state);

  const handleStateChange = (e) => {

    onChange({ state: e.target.value, city: '' });
  };

  const handleCityChange = (e) => {
    onChange({ state, city: e.target.value });
  };

  return (
    <div className="form-row">
      <div className="form-group">
        <label>{stateLabel}{required && ' *'}</label>
        <select
          value={state || ''}
          onChange={handleStateChange}
          required={required}
          disabled={disabled}
        >
          <option value="" disabled>— Select state —</option>
          {INDIA_STATES.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>{cityLabel}{required && ' *'}</label>
        <select
          value={city || ''}
          onChange={handleCityChange}
          required={required}
          disabled={disabled || !state}
        >
          <option value="" disabled>
            {state ? '— Select city —' : '— Choose state first —'}
          </option>
          {cities.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
