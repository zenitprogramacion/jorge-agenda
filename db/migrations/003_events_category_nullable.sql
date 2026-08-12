-- Allow events without a category; deleting a category nullifies past associations.
ALTER TABLE events DROP FOREIGN KEY fk_events_category;

ALTER TABLE events
  MODIFY category_id INT UNSIGNED NULL;

ALTER TABLE events
  ADD CONSTRAINT fk_events_category
    FOREIGN KEY (category_id) REFERENCES categories (id)
    ON DELETE SET NULL
    ON UPDATE CASCADE;
