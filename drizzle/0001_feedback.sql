CREATE TABLE soma_counts (
  month TEXT NOT NULL,
  metric TEXT NOT NULL,
  total INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (month,metric)
);
