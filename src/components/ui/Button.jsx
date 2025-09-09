export const Button = ({ children, onClick, className = '', variant = 'primary', type = 'button', disabled = false }) => {
    const baseClasses = 'px-4 py-2 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 disabled:bg-gray-300 disabled:cursor-not-allowed';
    const variants = {
      primary: 'bg-purple-600 text-white hover:bg-purple-700',
      secondary: 'bg-purple-100 text-purple-700 hover:bg-purple-200',
      outline: 'bg-transparent border border-gray-300 text-gray-700 hover:bg-gray-50',
      danger: 'bg-red-600 text-white hover:bg-red-700',
      ghost: 'bg-transparent text-gray-600 hover:bg-gray-100',
    };
    return (
      <button onClick={onClick} type={type} disabled={disabled} className={`${baseClasses} ${variants[variant]} ${className}`}>
        {children}
      </button>
    );
  };
