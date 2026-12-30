import React from "react";

export default function SnapshotsPanel({
  snapshots,
}) {
  return (
    <section className="snapshots-panel">
      <div className="snapshots-heading">
        <h2>Saved Snapshots</h2>
        <strong>{snapshots.length}</strong>
      </div>

      {snapshots.length === 0 ? (
        <p className="empty-snapshots">
          No snapshots captured yet.
        </p>
      ) : (
        <div className="snapshot-grid">
          {snapshots.map((snapshot) => (
            <article
              className="snapshot-card"
              key={snapshot.id}
            >
              <img
                src={snapshot.url}
                alt={snapshot.filename}
              />

              <div>
                <strong>{snapshot.direction}</strong>

                <p>{snapshot.timestamp}</p>

                <small>{snapshot.filename}</small>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
