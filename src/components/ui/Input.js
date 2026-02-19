import styles from './Input.module.css';

export default function Input({
    label,
    type = 'text',
    placeholder,
    value,
    onChange,
    name,
    error,
    icon
}) {
    return (
        <div className={styles.container}>
            {label && <label className={styles.label}>{label}</label>}
            <div className={styles.wrapper}>
                {icon && <span className={styles.icon}>{icon}</span>}
                <input
                    type={type}
                    name={name}
                    className={`${styles.input} ${error ? styles.errorInput : ''} ${icon ? styles.withIcon : ''}`}
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                />
            </div>
            {error && <span className={styles.errorText}>{error}</span>}
        </div>
    );
}
