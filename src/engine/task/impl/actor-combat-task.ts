import { ActorTask } from '@engine/task/impl/actor-task';
import { TaskBreakType, TaskStackGroup, TaskStackType } from '@engine/task/types';
import { Actor } from '@engine/world/actor/actor';
import { Npc } from '@engine/world/actor/npc';
import { Player } from '@engine/world/actor/player/player';

export class ActorCombatTask extends ActorTask<Actor> {
    constructor(
        subject: Actor,
        private readonly target: Actor,
        private readonly isRanged: boolean = false,
    ) {
        super(subject, {
            interval: 1,
            stackType: TaskStackType.NEVER,
            stackGroup: TaskStackGroup.ACTION,
            breakTypes: [TaskBreakType.ON_MANUAL_MOVE],
            immediate: true,
            repeat: true,
        });

        // Register the target with the combat state
        this.actor.combat.attack(this.target);
    }

    public onStop(): void {
        super.onStop();
        this.actor.combat.disengage();
    }

    public execute(): void {
        if (!this.isActive) return;

        // 1. Liveness & validity check
        if (this.target.skills.hitpoints.level <= 0) {
            this.stop();
            return;
        }
        if (this.actor instanceof Player && this.actor.skills.hitpoints.level <= 0) {
            this.actor.outgoingPackets.chatboxMessage('You have died!');
            this.stop();
            return;
        }

        const name = this.target instanceof Player ? this.target.username : this.target instanceof Npc ? this.target.name : 'Unknown';

        // 2. Facing
        this.actor.face(this.target);

        // 3. Distance & Pathing
        const requiredDistance = this.isRanged ? 7 : 1;
        // Calculate Chebyshev distance (diagonals = 1)
        const currentDistance = this.actor.position.getChebyshevDistance(this.target.position);

        if (currentDistance > requiredDistance) {
            // Walk toward the target.
            // Use Euclidean distance for search radius to avoid pathTo throwing Out of Range
            const searchRadius = Math.floor(this.actor.position.distanceBetween(this.target.position)) + 2;
            this.actor.pathfinding.walkTo(this.target.position, {
                ignoreDestination: true,
                pathingSearchRadius: searchRadius,
            });
            return;
        }

        // We are in range. Stop pathing.
        if (this.actor.walkingQueue.moving()) {
            this.actor.walkingQueue.clear();
        }

        // 4. Cooldown Check
        this.actor.combat.decrementCooldown();
        if (!this.actor.combat.canAttack()) {
            return;
        }

        // 5. Execution
        if (this.actor instanceof Player) {
            this.actor.playAnimation(this.isRanged ? 426 : 422);
            this.actor.outgoingPackets.chatboxMessage(`You attack the ${name}.`);
        } else if (this.actor instanceof Npc) {
            this.actor.playAnimation(this.isRanged ? 426 : 422);
            this.actor.say(`RAWWRRR! I am going to kill you ${name}!`);
        }

        this.actor.combat.applyCooldown();

        // 6. Retaliation
        // If the target is not attacking anyone, they should auto-retaliate
        if (!this.target.combat.hasTarget()) {
            this.target.enqueueBaseTask(new ActorCombatTask(this.target, this.actor, false));
        }
    }
}
