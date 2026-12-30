import * as R from 'ramda';
import {getRandomIndex} from './common-functions.js';

// Crossover

const crossoverProbability_ = 1;

const percentParentsDeletion_ = 4 / 10;

const shouldCrossOver_ = proba => R.pipe(Math.random, R.lt(1 - proba));

const computeCrossover_ = (reference, target, index) =>
	R.update(index, R.nth(index, reference), target);

const preserveHead_ = fn => R.converge(R.prepend, [R.head, R.pipe(R.tail, fn)]);

const crossOverThis_ = fixedStart => ref => target =>
	R.ifElse(
		() => Boolean(fixedStart),
		() =>
			preserveHead_(t => computeCrossover_(R.tail(ref), t, getRandomIndex(t)))(
				target,
			),
		() => computeCrossover_(ref, target, getRandomIndex(target)),
	)(target);

const crossOver_ = (proba, fixedStart) => (reference, target) =>
	R.when(shouldCrossOver_(proba), crossOverThis_(fixedStart)(reference))(
		target,
	);

// Map two elements of the array to create an offspring.
const magicMapperCooking_ = fixedStart => (acc, value) => [
	value,
	crossOver_(crossoverProbability_, fixedStart)(acc, value),
];

const createOffsprings_ = (population, fixedStart) =>
	R.pipe(
		R.converge(R.mapAccum(magicMapperCooking_(fixedStart)), [
			R.last,
			R.identity,
		]),
		R.last,
	)(population);

const crossOverPopulation = (population, {fixedStart = false} = {}) =>
	R.concat(
		R.slice(
			0,
			Math.ceil(population.length * percentParentsDeletion_),
			createOffsprings_(population, fixedStart),
		),
	)(
		R.slice(
			0,
			Math.floor(
				// eslint-disable-next-line no-mixed-operators
				population.length - population.length * percentParentsDeletion_,
			),
			population,
		),
	);

export {crossOverPopulation};
