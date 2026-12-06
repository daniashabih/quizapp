import React, { useId } from 'react';

/**
 * Modern, accessible input component with prefix and suffix icon slots.
 * Guarantees programmatic label association, ARIA error states, and zero icon overlap.
 */
export default function InputField({
    label,
    labelRight,
    prefixIcon: PrefixIcon,
    suffix,
    type = 'text',
    value,
    onChange,
    placeholder,
    required = false,
    autoComplete,
    autoFocus = false,
    disabled = false,
    error,
    className = '',
    inputClassName = '',
    id,
    name,
    ...rest
}) {
    const generatedId = useId();
    const inputId = id || generatedId;
    const errorId = `${inputId}-error`;

    return (
        <div className={`space-y-1 ${className}`}>
            {(label || labelRight) && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                    {label && (
                        <label htmlFor={inputId} className="input-label text-xs">
                            {label}
                        </label>
                    )}
                    {labelRight}
                </div>
            )}
            <div className={`input-group ${error ? 'has-error' : ''}`}>
                {PrefixIcon && (
                    <span className="input-prefix-icon" aria-hidden="true">
                        {React.isValidElement(PrefixIcon) ? PrefixIcon : <PrefixIcon size={16} />}
                    </span>
                )}
                <input
                    id={inputId}
                    name={name}
                    type={type}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    required={required}
                    autoComplete={autoComplete}
                    autoFocus={autoFocus}
                    disabled={disabled}
                    aria-invalid={error ? 'true' : undefined}
                    aria-describedby={error ? errorId : undefined}
                    className={`input-core text-base sm:text-sm ${inputClassName}`}
                    {...rest}
                />
                {suffix && (
                    <div className="input-suffix-wrapper flex items-center shrink-0">
                        {suffix}
                    </div>
                )}
            </div>
            {error && (
                <p id={errorId} role="alert" className="text-xs font-medium text-red-600 dark:text-red-400 mt-1">
                    {error}
                </p>
            )}
        </div>
    );
}
