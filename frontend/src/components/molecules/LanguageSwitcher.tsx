import { useI18n, type Lang } from '@/i18n';

const OPTIONS: Lang[] = ['en', 'id'];

function LanguageSwitcher({ className = '' }: { className?: string }) {
    const { lang, setLang, t } = useI18n();

    return (
        <div className={`lang-switch ${className}`} role="group" aria-label={t('lang.label')}>
            {OPTIONS.map(option => (
                <button
                    key={option}
                    type="button"
                    className={`lang-switch-btn ${lang === option ? 'active' : ''}`}
                    aria-pressed={lang === option}
                    title={option === 'en' ? t('lang.en') : t('lang.id')}
                    onClick={() => setLang(option)}
                >
                    {option.toUpperCase()}
                </button>
            ))}
        </div>
    );
}

export default LanguageSwitcher;
