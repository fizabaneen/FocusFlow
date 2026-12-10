import { Atom, Bot, Crosshair, Shield, Sparkles, Timer, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { THEMES } from '../../config/themes.js';

const THEME_ICONS = { Atom, Bot, Crosshair, Shield, Sparkles, Timer, Zap };

export default function PersonaThemeSelector({ selectedTheme, onChange }) {
  return (
    <section className="persona-selector" aria-labelledby="persona-selector-title">
      <div className="persona-selector-header">
        <div>
          <h2 className="persona-selector-title" id="persona-selector-title">Focus Persona</h2>
          <p className="persona-selector-caption">Choose your focus HUD</p>
        </div>
        <span className="persona-selector-current">
          {THEMES.find((theme) => theme.value === selectedTheme)?.label || 'Classic Noir'}
        </span>
      </div>
      <div className="persona-theme-list" role="group" aria-label="Hero and HUD themes">
        {THEMES.map((theme) => {
          const Icon = THEME_ICONS[theme.icon];
          const isSelected = selectedTheme === theme.value;
          return (
            <motion.button
              className={`persona-card backdrop-blur-md ${isSelected ? 'active' : ''}`}
              data-theme={theme.value}
              type="button"
              key={theme.value}
              aria-pressed={isSelected}
              aria-label={`${theme.label}: ${theme.description}`}
              onClick={() => onChange(theme.value)}
              animate={{
                borderColor: isSelected ? theme.accent : 'rgba(127, 127, 127, 0.22)',
                boxShadow: isSelected
                  ? `0 0 0 1px ${theme.accent}66, 0 0 22px ${theme.accent}30`
                  : '0 0 0 0px transparent',
                backgroundColor: isSelected ? `${theme.accent}12` : 'rgba(127, 127, 127, 0.06)',
              }}
              transition={{ duration: 0.28, ease: 'easeInOut' }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="persona-card-topline">
                <span className="persona-card-icon" style={{ color: theme.accent }}>
                  <Icon size={17} strokeWidth={2} aria-hidden="true" />
                </span>
                {isSelected && <span className="persona-card-active">Active</span>}
              </span>
              <span className="persona-card-name">{theme.label}</span>
              <span className="persona-card-description">{theme.description}</span>
              <span className="persona-card-swatches" aria-hidden="true">
                {theme.swatches.map((color, index) => (
                  <span key={`${theme.value}-${index}`} style={{ backgroundColor: color }} />
                ))}
              </span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
