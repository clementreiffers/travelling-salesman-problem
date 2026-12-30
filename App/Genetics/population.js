import * as R from 'ramda';
import {shuffleList} from './common-functions.js';

const createRandomCityPath_ = (maxCities, fixedStart = false) =>
	R.ifElse(
		() => Boolean(fixedStart),
		() => R.prepend(0, shuffleList(R.range(1, maxCities))),
		() => shuffleList(R.times(R.identity, maxCities)),
	)();

const createRandomIndiv_ = (maxCity, fixedStart = false) =>
	R.applySpec({
		path: () => createRandomCityPath_(maxCity, fixedStart),
	});

const appendIndivToPopulation_ = population => indiv =>
	R.nth(0, R.append(indiv, population));

const appendRandomIndivToPopulation_ = (maxCity, fixedStart) => population => () =>
	appendIndivToPopulation_(population)(createRandomIndiv_(maxCity, fixedStart)());

const createPop = ({maxPopulation, maxCities, fixedStart = false}) =>
	R.times(appendRandomIndivToPopulation_(maxCities, fixedStart)([]), maxPopulation);

export {createPop};
