package nl.witteveenbos.wbpp.domain;

public enum Phase {
    NEW_REQUEST,
    PROPOSAL,
    EXECUTION,
    EVALUATION,
    DONE;

    /** Returns the next phase, or the same if already DONE */
    public Phase next() {
        Phase[] values = values();
        return ordinal() < values.length - 1 ? values[ordinal() + 1] : this;
    }

    public boolean isDone() {
        return this == DONE;
    }
}
