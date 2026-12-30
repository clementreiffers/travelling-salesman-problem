import * as R from 'ramda';
import {getRandomIndex} from './common-functions.js';

// Order Crossover (OX)

const crossoverProbability_ = 1;

const percentParentsDeletion_ = 4 / 10;

const shouldCrossOver_ = proba => R.pipe(Math.random, R.lt(1 - proba));

const orderCrossover_ = (reference, target) => {
	const i = getRandomIndex(reference);
	const j = getRandomIndex(reference);
	const start = Math.min(i, j);
	const end = Math.max(i, j) + 1;
	const segment = R.slice(start, end, reference);
	const remaining = R.without(segment, target);
	const keepCount = target.length - segment.length;
	return R.unnest([
		R.slice(0, start, remaining),
		segment,
		R.slice(start, keepCount, remaining),
	]);
};

const preserveHead_ = fn => R.converge(R.prepend, [R.head, R.pipe(R.tail, fn)]);

const crossOverThis_ = fixedStart => ref => target =>
	R.ifElse(
		() => Boolean(fixedStart),
		() => preserveHead_(t => orderCrossover_(R.tail(ref), t))(target),
		() => orderCrossover_(ref, target),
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
