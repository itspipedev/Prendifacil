import React from 'react';
import PropTypes from 'prop-types';

const Card = ({ title, children, className = '', ...props }) => {
  return (
    <div className={`bg-gradient-to-br from-white to-gray-50 shadow-lg rounded-xl p-6 border border-gray-200 hover:shadow-xl transition-shadow duration-300 ${className}`} {...props}>
      {title && <h3 className="text-xl font-semibold mb-4 text-gray-800 tracking-tight">{title}</h3>}
      <div className="text-gray-700 leading-relaxed">
        {children}
      </div>
    </div>
  );
};

Card.propTypes = {
  title: PropTypes.string,
  children: PropTypes.node,
  className: PropTypes.string,
};

export default Card;