const toPublicRecord = (record) => {
  const value = record.toObject ? record.toObject() : record;
  const { _id, passwordHash, ...fields } = value;
  return { ...fields, id: String(_id) };
};

module.exports = { toPublicRecord };
