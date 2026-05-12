import { TaskExecutor } from "@engine/action/hook/task";
import { NpcInteractionAction, NpcInteractionActionHook } from "@engine/action/pipe/npc-interaction.action";
import { PlayerInteractionAction, PlayerInteractionActionHook } from "@engine/action/pipe/player-interaction.action";

// There's so much more to consider and do here ...
//
const activate_npc_combat = (task: TaskExecutor<NpcInteractionAction>, elapsedTicks = 0) => {
    const { player, npc, position, option } = task.actionData

    const isRanged = true; // player.equipment.hasType('bow');
    const requiredDistance = isRanged ? 7 : 1;
    const currentDistance = player.position.distanceBetween(npc.position);

    if (currentDistance > requiredDistance) {
        // Not in range yet! Walk towards them and wait for the next tick.
        if (!player.walkingQueue.moving)
            player.pathfinding.walkTo(npc.position, {});
        return { callbackResult: false, shouldContinueLooping: true };
    }
    // We are in range! Stop walking ...
    player.walkingQueue.clear()

    // ... and perform the attack.
    player.playAnimation(isRanged ? 426 : 422); // Bow vs Punch
    player.outgoingPackets.chatboxMessage(`You attack the ${npc.name}.`);
    task.stop() // temp
}

const activate_player_combat = (task: TaskExecutor<PlayerInteractionAction>, elapsedTicks = 0) => {
    const { player, otherPlayer, position } = task.actionData
    player.outgoingPackets.chatboxMessage(`Combat initiated with ${otherPlayer.username}.`)
    console.info(`PvP combat initiated between ${player.username} and ${otherPlayer.username}`)
    task.stop()
}

export default {
    pluginId: 'rs:combat_test',
    hooks: [
        {
            type: 'npc_interaction',
            options: 'attack',
            // walkTo: true,
            task: {
                activate: activate_npc_combat,
                interval: 1,
            },
        } as NpcInteractionActionHook,
        {
            type: 'player_interaction',
            options: 'yeet',
            // walkTo: true,
            task: {
                activate: activate_player_combat,
                interval: 1,
            }
        } as PlayerInteractionActionHook
    ]
}
