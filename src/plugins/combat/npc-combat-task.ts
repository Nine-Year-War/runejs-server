import { ActorTask } from '@engine/task/impl/actor-task';
import { TaskStackGroup, TaskStackType } from '@engine/task/types';
import type { Npc } from '@engine/world/actor/npc';
import type { Player } from '@engine/world/actor/player/player';

/**
 * A repeating combat task that walks the player toward the NPC every tick and
 * attacks when in range.
 *
 * Why ActorTask directly (not ActorActorInteractionTask / ActorWalkToTask):
 *   - ActorWalkToTask uses breakTypes: [ON_MOVE], which stops the task the moment
 *     walkTo is called (because walkTo emits movementQueued$).
 *   - The old TaskExecutor+interval approach was cancelled by the action pipeline
 *     which also subscribes to movementQueued$ and cancels all TaskExecutors.
 *   - By using ActorTask with NO breakTypes, neither mechanism cancels us.
 *     We control our own lifecycle and call walkTo safely every tick.
 */
export class NpcCombatTask extends ActorTask<Player> {
    constructor(
        player: Player,
        private readonly npc: Npc,
        private readonly isRanged: boolean = false,
    ) {
        super(player, {
            interval: 1,
            stackType: TaskStackType.NEVER,
            stackGroup: TaskStackGroup.ACTION,
            breakTypes: [], // No ON_MOVE — we call walkTo ourselves each tick
            immediate: true,
            repeat: true,
        });
    }

    public execute(): void {
        if (!this.isActive) return;

        const requiredDistance = this.isRanged ? 7 : 1;
        const currentDistance = this.actor.position.distanceBetween(this.npc.position);

        if (currentDistance > requiredDistance) {
            // Walk toward the NPC. Dynamic radius prevents pathTo "Out of range" throw.
            const searchRadius = Math.floor(currentDistance) + 2;
            this.actor.pathfinding.walkTo(this.npc.position, {
                ignoreDestination: true,
                pathingSearchRadius: searchRadius,
            });
            return;
        }

        // In range — stop and attack.
        this.actor.walkingQueue.clear();
        this.actor.playAnimation(this.isRanged ? 426 : 422);
        this.actor.outgoingPackets.chatboxMessage(`You attack the ${this.npc.name}.`);


        // Temp: stop after one hit. A real loop would wait one attack tick then repeat.
        // this.stop();
    }
}
