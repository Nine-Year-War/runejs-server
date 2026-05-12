import { Effect } from "effect";

describe('Effect Library Playground', () => {
    it('should successfully map and flatMap (chain) effects', async () => {
        // A simple function that might fail
        const divide = (a: number, b: number): Effect.Effect<number, Error> =>
            b === 0 ? Effect.fail(new Error("Cannot divide by zero")) : Effect.succeed(a / b);

        // Chaining operations
        const program = Effect.succeed(10).pipe(
            Effect.flatMap(n => divide(n, 2)),
            Effect.flatMap(n => divide(n, 5))
        );

        // Run the effect
        const result = await Effect.runPromise(program);
        expect(result).toBe(1);
    });

    it('should act like a Scala for-comprehension using Effect.gen', async () => {
        const divide = (a: number, b: number): Effect.Effect<number, Error> =>
            b === 0 ? Effect.fail(new Error("Cannot divide by zero")) : Effect.succeed(a / b);

        const program = Effect.gen(function* () {
            const a = yield* Effect.succeed(10);
            const b = yield* divide(a, 2);
            const result = yield* divide(b, 5);
            
            return result;
        });

        const result = await Effect.runPromise(program);
        expect(result).toBe(1);
    });

    it('should handle failures cleanly', async () => {
        const divide = (a: number, b: number): Effect.Effect<number, Error> =>
            b === 0 ? Effect.fail(new Error("Cannot divide by zero")) : Effect.succeed(a / b);

        const program = Effect.succeed(10).pipe(
            Effect.flatMap(n => divide(n, 0)), // This will fail
            Effect.flatMap(n => divide(n, 5))  // This will never run
        );

        // Run the effect and expect it to throw the error
        await expect(Effect.runPromise(program)).rejects.toThrow("Cannot divide by zero");
    });
});
