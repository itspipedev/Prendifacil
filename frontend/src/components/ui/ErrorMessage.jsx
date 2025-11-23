import React from 'react';
import PropTypes from 'prop-types';

const ErrorMessage = ({ message, className = '', ...props }) => {
  if (!message) return null;

  return (
    <div className={`text-red-700 text-sm bg-gradient-to-r from-red-50 to-red-100 border border-red-200 rounded-lg p-3 shadow-sm ${className}`} {...props}>
      {message}
    </div>
  );
};

ErrorMessage.propTypes = {
  message: PropTypes.string,
  className: PropTypes.string,
};

export default ErrorMessage;