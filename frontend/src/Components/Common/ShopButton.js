import React from 'react';
import { Link } from 'react-router-dom';
import './ShopButton.css';

const ShopButton = ({
    children,
    to,
    href,
    onClick,
    variant = 'primary',
    size = 'medium',
    disabled = false,
    loading = false,
    icon,
    iconPosition = 'right',
    className = '',
    target,
    type = 'button',
    ...props
}) => {
    const buttonClass = `shop-button shop-button--${variant} shop-button--${size} ${className} ${disabled ? 'shop-button--disabled' : ''} ${loading ? 'shop-button--loading' : ''}`;

    const buttonContent = (
        <>
            {loading && <span className="shop-button__spinner">⏳</span>}
            {icon && iconPosition === 'left' && <span className="shop-button__icon shop-button__icon--left">{icon}</span>}
            <span className="shop-button__text">{children}</span>
            {icon && iconPosition === 'right' && <span className="shop-button__icon shop-button__icon--right">{icon}</span>}
        </>
    );

    // External link
    if (href) {
        return (
            <a
                href={href}
                className={buttonClass}
                target={target}
                rel={target === '_blank' ? 'noopener noreferrer' : undefined}
                {...props}
            >
                {buttonContent}
            </a>
        );
    }

    // Internal navigation link
    if (to) {
        return (
            <Link
                to={to}
                className={buttonClass}
                {...props}
            >
                {buttonContent}
            </Link>
        );
    }

    // Regular button
    return (
        <button
            type={type}
            className={buttonClass}
            onClick={onClick}
            disabled={disabled || loading}
            {...props}
        >
            {buttonContent}
        </button>
    );
};

export default ShopButton;