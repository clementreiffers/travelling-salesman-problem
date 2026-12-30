import * as R from 'ramda';
import {getRandomIndex} from './common-functions.js';

// Mutation : 35% probability, 50% segment inversion (2-opt), 50% single-city move

const mutateProbability_ = 0.35;

const shouldMutate_ = R.pipe(Math.random, R.lt(1 - mutateProbability_));

const moveMutate_ = R.converge(R.move, [
	getRandomIndex,
	getRandomIndex,
	R.identity,
]);

const invertSlice_ = (from, to, list) =>
	R.unnest([
		R.slice(0, from, list),
		R.reverse(R.slice(from, to + 1, list)),
		R.slice(to + 1, list.length, list),
	]);

const inversionMutate_ = list => {
	const i = getRandomIndex(list);
	const j = getRandomIndex(list);
	return invertSlice_(Math.min(i, j), Math.max(i, j), list);
};

const mutate_ = R.ifElse(
	() => R.lt(Math.random(), 0.5),
	inversionMutate_,
	moveMutate_,
);

const preserveHead_ = fn => R.converge(R.prepend, [R.head, R.pipe(R.tail, fn)]);

const tryMutate_ = fixedStart =>
	R.when(
		shouldMutate_,
		R.ifElse(() => Boolean(fixedStart), preserveHead_(mutate_), mutate_),
	);

const mutatePopulation = (population, {fixedStart = false} = {}) =>
	R.map(tryMutate_(fixedStart), population);

export {mutatePopulation};
