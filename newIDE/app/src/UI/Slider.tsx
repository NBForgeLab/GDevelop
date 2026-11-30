import * as React from 'react';
import MuiSlider from '@material-ui/core/Slider';
import { makeStyles } from '@material-ui/core/styles';

type Props<T> = {
  value: T;
  min: number;
  max: number;
  step: number | null;
  scale?: (arg0: number) => number;
  valueLabelDisplay?: 'auto';
  valueLabelFormat?: (value: number, index: number) => string;
  marks?:
    | boolean
    | {
        value: number;
        label: React.ReactNode;
      }[];
  onChange: (value: T) => void;
};

// We are obliged to override the label color value since it is not
// customizable from Slider props.
const useStyles = makeStyles((theme) => {
  return {
    valueLabel: {
      '& > span > span': { color: theme.palette.secondary.contrastText },
    },
  };
});

const Slider = <T extends number | [number, number]>(
  props: Props<T>
): React.ReactElement => {
  const classes = useStyles();
  return (
    <MuiSlider
      classes={classes}
      color="secondary"
      marks={props.marks}
      valueLabelDisplay={props.valueLabelDisplay}
      valueLabelFormat={props.valueLabelFormat}
      value={props.value}
      scale={props.scale}
      track={false}
      onChange={(e, newValue) => props.onChange(newValue as T)}
      min={props.min}
      max={props.max}
      step={props.step}
    />
  );
};

export default Slider;
