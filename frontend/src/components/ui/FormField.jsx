import React from 'react';
import PropTypes from 'prop-types';

const FormField = ({
  label,
  type = 'text',
  placeholder,
  register,
  errors,
  name,
  required = false,
  className = '',
  ...props
}) => {
  const error = errors?.[name]?.message;

  const baseClasses = 'w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 transition-colors duration-200';
  const errorClasses = error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500';
  const classes = `${baseClasses} ${errorClasses} ${className}`;

  return (
    <div className="w-full mb-6">
      {label && (
        <label className="block text-sm font-semibold text-gray-800 mb-2 tracking-wide">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        className={classes}
        {...register(name)}
        {...props}
      />
      {error && <p className="mt-2 text-sm text-red-600 font-medium">{error}</p>}
    </div>
  );
};

FormField.propTypes = {
  label: PropTypes.string,
  type: PropTypes.string,
  placeholder: PropTypes.string,
  register: PropTypes.func.isRequired,
  errors: PropTypes.object,
  name: PropTypes.string.isRequired,
  required: PropTypes.bool,
  className: PropTypes.string,
};

export default FormField;