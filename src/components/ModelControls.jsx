import { K_OPTIONS } from '../config.js'
import { modelLabel, sizeLabel } from '../models.js'

/** Which models to show and how long the lists are; `selection` comes from useSelection(). */
export default function ModelControls({ selection, models, children }) {
  const { size, sizeOptions, custom, k, selected, update } = selection

  function changeSize(value) {
    if (value === 'custom') {
      // start the custom choice from what is on screen
      update({ size: 'custom', models: custom.length ? custom : selected.map(m => m.name) })
    } else {
      update({ size: value, models: null })
    }
  }

  function toggle(name, on) {
    update({ models: on ? [...custom, name] : custom.filter(n => n !== name) })
  }

  return (
    <div className="controls">
      <label>
        Mô hình
        <select value={String(size)} onChange={e => changeSize(e.target.value)}>
          {sizeOptions.map(n => (
            <option key={n} value={String(n)}>{sizeLabel(models, n)}</option>
          ))}
          <option value="all">Mọi mô hình đang phục vụ</option>
          <option value="custom">Tự chọn mô hình…</option>
        </select>
      </label>
      <label>
        Độ dài danh sách
        <select value={k} onChange={e => update({ k: e.target.value })}>
          {K_OPTIONS.map(n => (
            <option key={n} value={n}>{n} sản phẩm</option>
          ))}
        </select>
      </label>
      {children}
      {size === 'custom' && (
        <fieldset className="picker">
          <legend>Các mô hình được hiển thị</legend>
          {models.map(m => (
            <label key={m.name} className="check">
              <input type="checkbox" checked={custom.includes(m.name)} onChange={e => toggle(m.name, e.target.checked)} />
              {modelLabel(m)}
            </label>
          ))}
        </fieldset>
      )}
    </div>
  )
}
