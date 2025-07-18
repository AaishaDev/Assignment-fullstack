module.exports = (sequelize, DataTypes) => {
  const Plan = sequelize.define('Plan', {
    name: DataTypes.STRING,
    price: DataTypes.FLOAT,
    billing_cycle: DataTypes.ENUM('monthly', 'yearly'),
    features: DataTypes.TEXT
  }, {
    tableName: 'plans',
    timestamps: false
  });

  Plan.associate = (models) => {
    Plan.hasMany(models.Subscription, { foreignKey: 'plan_id' });
    Plan.hasMany(models.Billing, { foreignKey: 'plan_id' });
  };

  return Plan;
};
