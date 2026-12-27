import { useTheme } from '../theme/ThemeContext'
import { themeKeys, themes } from '../theme/themes'
import { ThemeIcon } from './icons'

/** All themes side by side. When stacked there is only room for one button, which shows the next theme. */
export function ThemeSwitcher({ inert }: { inert: boolean }) {
  const { themeKey, setTheme } = useTheme()
  const next = themeKeys[(themeKeys.indexOf(themeKey) + 1) % themeKeys.length]

  return (
    <div
      role="group"
      aria-label="Colour theme"
      inert={inert}
      className="fixed top-[18px] left-[max(3vw,16px)] z-3 flex rounded-[28px] bg-nav p-[5px] text-on-nav stack:top-3.5 stack:right-3 stack:left-auto stack:p-[3px]"
    >
      {themeKeys.map((key) => {
        const label = `${themes[key].name} theme`
        return (
          <button
            key={key}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={key === themeKey}
            onClick={(e) => {
              if (key === themeKey) return
              const box = e.currentTarget.getBoundingClientRect()
              setTheme(key, { x: box.left + box.width / 2, y: box.top + box.height / 2 })
            }}
            className={`group grid h-11 w-11 place-items-center rounded-[22px] transition-colors duration-300 focus-visible:-outline-offset-4 aria-pressed:bg-on-nav aria-pressed:text-nav ${key === next ? '' : 'stack:hidden'}`}
          >
            <ThemeIcon theme={key} />
          </button>
        )
      })}
    </div>
  )
}
