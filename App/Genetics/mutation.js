import * as R from 'ramda';
import {getRandomIndex} from './common-functions.js';

// Mutation :

const mutateProbability_ = 1 / 5; // 0.2 mutation percent probability

const shouldMutate_ = R.pipe(Math.random, R.lt(1 - mutateProbability_));

const mutate_ = R.converge(R.move, [
	getRandomIndex,
	getRandomIndex,
	R.identity,
]);

const preserveHead_ = fn => R.converge(R.prepend, [R.head, R.pipe(R.tail, fn)]);

const tryMutate_ = fixedStart =>
	R.when(
		shouldMutate_,
		R.ifElse(() => Boolean(fixedStart), preserveHead_(mutate_), mutate_),
	);

const mutatePopulation = (population, {fixedStart = false} = {}) =>
	R.map(tryMutate_(fixedStart), population);

export {mutatePopulation};
