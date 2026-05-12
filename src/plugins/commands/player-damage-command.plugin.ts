import type { commandActionHandler } from "@engine/action/pipe/player-command.action";
import { SkillName } from "@engine/world/actor/skills";
import { DamageType } from "@engine/world/actor/update-flags";

const action: commandActionHandler = details => {
    const { player, args } = details;

    const damageAmount: number = args.damageAmount as number;

    const hpName = 'hitpoints';
    const hp = player.skills[hpName];
    const maxHp = hp.levelForExp;
    const curHp = hp.level;
    const newHp = curHp - damageAmount;

    player.skills.setHitpoints(newHp)
    player.outgoingPackets.updateSkill(player.skills.getSkillId(hpName), newHp, hp.exp)
    player.updateFlags.addDamage(damageAmount, DamageType.DAMAGE, newHp, maxHp)

    // TODO Player death with gravestone! This will be fun.
}

export default {
    pluginId: 'rs:player_damage_command',
    hooks: [
        {
            type: 'player_command',
            commands: ['damage', 'dmg'],
            args: [
                {
                    name: 'damageAmount',
                    type: 'number',
                },
            ],
            handler: action,
        },
    ],
};
