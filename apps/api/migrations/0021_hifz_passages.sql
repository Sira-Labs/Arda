-- Ḥifẓ revision (ADR-0028): what a person has memorised, passage by passage, and how it stands.
-- Private to the person like study notes: no teacher or admin route reads it. Kept on the device
-- first and synced with the progress: per passage the later `updated_at` (epoch milliseconds)
-- wins; a passage no longer kept stays as `removed`, so an older device cannot bring it back.
-- It cascades with the account (A5) and is in the export (`progress.passages`).

create table if not exists hifz_passages (
  user_id      uuid not null references users (id) on delete cascade,
  sura         smallint not null check (sura between 1 and 114),
  aya_from     smallint not null check (aya_from >= 1),
  aya_to       smallint not null,
  -- 1 (weak, back tomorrow) to 5 (firm, back in two weeks).
  box          smallint not null check (box between 1 and 5),
  -- When it was last recited from memory; 0: not yet since it was marked.
  last_at      bigint not null check (last_at >= 0),
  -- As it stood before the day of `last_at`: the day's portion is worked out from this.
  morning_box  smallint not null check (morning_box between 1 and 5),
  morning_last bigint not null check (morning_last >= 0),
  -- The āyāt where the person got stuck the last time.
  stuck        smallint[] not null default '{}',
  removed      boolean not null default false,
  added_at     bigint not null check (added_at >= 0),
  updated_at   bigint not null check (updated_at >= 0),
  primary key (user_id, sura, aya_from, aya_to),
  check (aya_to >= aya_from)
);
