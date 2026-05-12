import { NpcInteractionAction, NpcInteractionActionHook } from "@engine/action/pipe/npc-interaction.action";
import { PlayerInteractionAction, PlayerInteractionActionHook } from "@engine/action/pipe/player-interaction.action";
import { ActorCombatTask } from "../../engine/task/impl/actor-combat-task";

/**
 * NPC combat entry point.
 * Instead of using the old TaskExecutor/interval system (which is cancelled the
 * moment walkTo emits movementQueued$), we enqueue a proper scheduler-based
 * NpcCombatTask via enqueueBaseTask. That task runs every game tick independently
 * of the action pipeline and manages its own walk-to + attack loop.
 */
const activate_npc_combat = ({ player, npc }: NpcInteractionAction) => {
    const isRanged = true; // player.equipment.hasType('bow');
    player.enqueueBaseTask(new ActorCombatTask(player, npc, isRanged));
};

const activate_player_combat = ({ player, otherPlayer }: PlayerInteractionAction) => {
    player.outgoingPackets.chatboxMessage(`Combat initiated with ${otherPlayer.username}.`);
    console.info(`PvP combat initiated between ${player.username} and ${otherPlayer.username}`);
    const isRanged = false; // TODO: equipment check
    player.enqueueBaseTask(new ActorCombatTask(player, otherPlayer, isRanged));
};

export default {
    pluginId: 'rs:combat_test',
    hooks: [
        {
            type: 'npc_interaction',
            options: 'attack',
            handler: activate_npc_combat,
        } as NpcInteractionActionHook,
        {
            type: 'player_interaction',
            options: 'yeet',
            handler: activate_player_combat,
        } as PlayerInteractionActionHook,
    ],
};
