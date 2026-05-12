import type { SkillName } from '@engine/world/actor/skills';
import * as combatStylesImport from '../../../../data/config/combat-styles.json';
import { Player } from './player/player';
import { Npc } from './npc';
import { Actor } from './actor';

export interface CombatStyles {
    [key: string]: CombatStyle[];
}

export interface CombatStyle {
    type: 'slash' | 'stab' | 'crush';
    exp: SkillName | SkillName[];
    anim: string | string[];
    button_id: number;
}

export const combatStyles: CombatStyles = combatStylesImport as CombatStyles;

export class Combat {
    constructor(
        private subject: Actor,
    ) {
        this.subject = subject;
    }

    private target: Actor | undefined = undefined;
    private attacking: boolean = false;
    private defending: boolean = false;
    private attackTimer: number = 0;
    private defenceTimer: number = 0;
    private attackSpeed: number = 3;
    private defenceSpeed: number = 0;

    public hasTarget() {
        return this.target !== null && this.target !== undefined;
    }

    public attack(target: Actor) {
        this.target = target;
        this.attacking = true;
    }

    public defend(attacker: Actor) {
        this.target = attacker;
        this.defending = true;
    }

    public getTarget(): Actor | undefined {
        return this.target;
    }

    public canAttack(): boolean {
        return this.attackTimer <= 0;
    }

    public applyCooldown(): void {
        this.attackTimer = this.attackSpeed;
    }

    public decrementCooldown(): void {
        if (this.attackTimer > 0) {
            this.attackTimer--;
        }
    }

    public disengage(): void {
        this.target = undefined;
        this.attacking = false;
        this.defending = false;
    }
}

/**
 * Might not be useful if combat is handled per actor.
 * But it's a good idea to have a combat manager in case we need to handle
 * combat globally. Could be used for things like global combat rules,
 * combat events, etc.
 */
export class CombatMonitor {
    constructor(
        private readonly players: Player[],
        private readonly npcs: Npc[],
        private readonly combatAllowed: {
            playersAllowed: boolean;
            npcsAllowed: boolean;
        },
        private readonly dropClaiming: {
            npcs: boolean;
            players: boolean;

        },
        private readonly multiCombat: {
            allowed: boolean;
            maxSize: number;
            maxDistance: number;
        },
        private readonly graves: {
            npcs: boolean;
            players: boolean;
        },
    ) {
        this.players = players;
        this.npcs = npcs;

        this.combatAllowed.playersAllowed = true;
        this.combatAllowed.npcsAllowed = true;
        this.dropClaiming.npcs = true;
        this.dropClaiming.players = true;
        this.multiCombat.allowed = true;
        this.multiCombat.maxSize = 2;
        this.multiCombat.maxDistance = 5;
        this.graves.npcs = true;
        this.graves.players = true;
    }

    public registerPlayer(player: Player) {
        this.players.push(player);
        return true;
    }

    public registerNpc(npc: Npc) {
        this.npcs.push(npc);
        return true;
    }

    public unregisterPlayer(player: Player) {
        this.players.splice(this.players.indexOf(player), 1);
        return true;
    }

    public unregisterNpc(npc: Npc) {
        this.npcs.splice(this.npcs.indexOf(npc), 1);
        return true;
    }

    public start() {

    }
}
