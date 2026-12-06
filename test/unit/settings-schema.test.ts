import { describe, expect, it } from 'vitest';
import { SETTINGS_SCHEMA, coerceSettingValue, findSettingField } from '../../src/shared/webview/settings-schema';

describe('settings schema', () => {
  it('finds a field by its dotted key', () => {
    const field = findSettingField('sql.dialect');
    expect(field?.label).toBe('Dialect');
    expect(field?.section).toBe('SQL');
  });

  it('returns undefined for an unknown key', () => {
    expect(findSettingField('not.a.real.key')).toBeUndefined();
  });

  it('every schema field has a unique key', () => {
    const keys = SETTINGS_SCHEMA.map((f) => f.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe('coerceSettingValue', () => {
  it('accepts a valid boolean for a boolean field', () => {
    const field = findSettingField('formatOnSave')!;
    expect(coerceSettingValue(field, true)).toBe(true);
    expect(coerceSettingValue(field, false)).toBe(false);
  });

  it('rejects a non-boolean for a boolean field', () => {
    const field = findSettingField('formatOnSave')!;
    expect(coerceSettingValue(field, 'true')).toBeUndefined();
  });

  it('accepts a number within range for a number field', () => {
    const field = findSettingField('indentSize')!;
    expect(coerceSettingValue(field, 4)).toBe(4);
  });

  it('rejects a number outside the declared min/max', () => {
    const field = findSettingField('indentSize')!;
    expect(coerceSettingValue(field, 0)).toBeUndefined();
    expect(coerceSettingValue(field, 100)).toBeUndefined();
  });

  it('rejects a non-numeric value for a number field', () => {
    const field = findSettingField('indentSize')!;
    expect(coerceSettingValue(field, 'four')).toBeUndefined();
  });

  it('accepts a value present in a select field options list', () => {
    const field = findSettingField('sql.dialect')!;
    expect(coerceSettingValue(field, 'postgresql')).toBe('postgresql');
  });

  it('rejects a value not present in a select field options list', () => {
    const field = findSettingField('sql.dialect')!;
    expect(coerceSettingValue(field, 'oracle')).toBeUndefined();
  });
});
