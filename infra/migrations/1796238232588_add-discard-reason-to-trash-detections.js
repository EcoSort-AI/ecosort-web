exports.up = (pgm) => {
  pgm.addColumns("trash_detections", {
    discard_reason: {
      type: "varchar(50)",
      notNull: false,
      default: null,
    },
  });

  pgm.addConstraint("trash_detections", "check_discard_reason_enum", {
    check:
      "discard_reason IS NULL OR discard_reason IN ('empty_plate', 'non_waste', 'other')",
  });

  pgm.createIndex("trash_detections", "discard_reason", {
    name: "idx_trash_detections_discard_reason",
    where: "review_status = 'invalid'",
    ifNotExists: true,
  });
};

exports.down = false;
