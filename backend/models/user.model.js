module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    name: DataTypes.STRING,
    email: DataTypes.STRING
  }, {
    tableName: 'users',
    timestamps: false
  });

  User.associate = (models) => {
    User.hasMany(models.Subscription, { foreignKey: 'user_id' });
    User.hasMany(models.Billing, { foreignKey: 'user_id' });
  };

  return User;
};
