import type { Actor } from '@engine/world/actor/actor';
import type { Subscription } from 'rxjs';
import { Task } from '../task';
import type { TaskConfig } from '../types';
import { TaskBreakType } from '../types';

/**
 * A task that is executed by an actor.
 *
 * If the task has a break type of ON_MOVE, the ActorTask will subscribe to the actor's
 * movement events and will stop executing when the actor moves.
 *
 * @author jameskmonger
 */
export abstract class ActorTask<TActor extends Actor = Actor> extends Task {
    /**
     * A function that is called when a movement event is queued on the actor.
     *
     * This will be `null` if the task does not break on movement.
     */
    private walkingQueueSubscription: Subscription | null = null;

    /**
     * A function that is called when a movement is started or cancelled on the actor.
     */
    private manualMoveSub?: Subscription;

    /**
     * @param actor The actor executing this task.
     * @param config The task configuration.
     */
    constructor(
        protected readonly actor: TActor,
        config?: TaskConfig,
    ) {
        super(config);

        this.listenForMovement();
    }

    /**
     * Called when the task is stopped and unsubscribes from the actor's walking queue if necessary.
     *
     * TODO (jameskmonger) unit test this
     */
    public onStop(): void {
        if (this.walkingQueueSubscription) {
            this.walkingQueueSubscription.unsubscribe();
        }
        if (this.manualMoveSub) {
            this.manualMoveSub.unsubscribe();
        }
    }

    /**
     * If required, listen to the actor's walking queue to stop the task
     *
     * This function uses `setImmediate` to ensure that the subscription to the
     * walking queue is not created
     *
     * TODO (jameskmonger) unit test this
     */
    private listenForMovement(): void {
        if (this.breaksOn(TaskBreakType.ON_MOVE)) {
            setImmediate(() => {
                this.walkingQueueSubscription = this.actor.walkingQueue.movementQueued$.subscribe(() => {
                    this.stop();
                });
            });
        }

        // Listen specifically for manual clicks
        if (this.breaksOn(TaskBreakType.ON_MANUAL_MOVE)) {
            setImmediate(() => {
                this.manualMoveSub = this.actor.walkingQueue.manualMovementQueued$.subscribe(() => {
                    this.stop();
                });
            });
        }
    }
}
