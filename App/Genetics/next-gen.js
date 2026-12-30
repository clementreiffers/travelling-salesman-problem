import * as R from 'ramda';
import {mutatePopulation} from './mutation.js';
import {crossOverPopulation} from './crossover.js';
import {repairPopulation} from './repair.js';
import {getScoreFromPopulation, sortListByScores} from './scores.js';

const evolvePaths_ = (fixedStart, elitismCount) => population => {
	const elites = R.ifElse(
		() => R.gt(elitismCount, 0),
		() => R.pipe(R.take(elitismCount), R.pluck('path'))(population),
		R.always([]),
	)();

	const evolved = R.pipe(
		R.pluck('path'),
		p => mutatePopulation(p, {fixedStart}),
		p => crossOverPopulation(p, {fixedStart}),
		repairPopulation,
	)(population);

	return R.ifElse(
		() => R.gt(elitismCount, 0),
		() => R.pipe(R.concat(elites), R.take(R.length(population)))(evolved),
		R.always(evolved),
	)();
};

const nextGeneration = (
	map,
	{
		maxDistance,
		distanceMatrix,
		closedLoop = false,
		elitismCount = 0,
		fixedStart = false,
	} = {},
	population = [],
) =>
	R.pipe(
		evolvePaths_(fixedStart, elitismCount),
		getScoreFromPopulation(map, maxDistance, {distanceMatrix, closedLoop}),
		sortListByScores(maxDistance),
		R.reverse, // To have the best scores on the top of the list
	)(population);

export default nextGeneration;
