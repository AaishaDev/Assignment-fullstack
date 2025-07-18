module.exports = (sequelize, DataTypes) => {
  const Billing = sequelize.define('Billing', {
    user_id: DataTypes.INTEGER,
    plan_id: DataTypes.INTEGER,
    amount: DataTypes.DECIMAL(10, 2),
    payment_date: DataTypes.DATEONLY,
    transaction_id: DataTypes.STRING
  }, {
    tableName: 'billing',
    timestamps: false
  });

  Billing.associate = (models) => {
    Billing.belongsTo(models.User, { foreignKey: 'user_id' });
    Billing.belongsTo(models.Plan, { foreignKey: 'plan_id' });
  };

  return Billing;
};
