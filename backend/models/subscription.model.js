module.exports = (sequelize, DataTypes) => {
  const Subscription = sequelize.define('Subscription', {
    user_id: DataTypes.INTEGER,
    plan_id: DataTypes.INTEGER,
    start_date: DataTypes.DATE,
    status: DataTypes.ENUM('active', 'cancelled'),
    updated_at: DataTypes.DATE
  }, {
    tableName: 'subscriptions',
    timestamps: false
  });

  Subscription.associate = (models) => {
    Subscription.belongsTo(models.User, { foreignKey: 'user_id' });
    Subscription.belongsTo(models.Plan, { foreignKey: 'plan_id' });

  };

  return Subscription;
};
