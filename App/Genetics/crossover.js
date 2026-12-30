import * as R from 'ramda';
import {getRandomIndex} from './common-functions.js';

// Order Crossover (OX)

const crossoverProbability_ = 1;

const percentParentsDeletion_ = 4 / 10;

const shouldCrossOver_ = proba => R.pipe(Math.random, R.lt(1 - proba));

const buildOrderCrossover_ = (reference, target, start, end) =>
	R.pipe(
		R.slice(start, end),
		segment =>
			R.pipe(
				R.without(segment),
				remaining =>
					R.unnest([
						R.slice(0, start, remaining),
						segment,
						R.slice(
							start,
							R.subtract(R.length(target), R.length(segment)),
							remaining,
						),
					]),
			)(target),
	)(reference);

const orderCrossoverWithBounds_ = (reference, target) => (i, j) =>
	buildOrderCrossover_(
		reference,
		target,
		R.min(i, j),
		R.inc(R.max(i, j)),
	);

const orderCrossover_ = (reference, target) =>
	orderCrossoverWithBounds_(reference, target)(
		getRandomIndex(reference),
		getRandomIndex(reference),
	);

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
