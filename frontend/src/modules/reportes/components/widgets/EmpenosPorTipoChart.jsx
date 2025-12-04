import { PieChart, Pie, Cell, Tooltip } from 'recharts';

const EmpenosPorTipoChart = ({ data }) => {
  return (
    <PieChart width={400} height={400}>
      <Pie
        data={data}
        cx={200}
        cy={200}
        labelLine={false}
        label={({ tipo_articulo, cantidad_empenos }) => `${tipo_articulo}: ${cantidad_empenos}`}
        outerRadius={80}
        fill="#8884d8"
        dataKey="cantidad_empenos"
      >
        {data.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={['#0088FE', '#00C49F', '#FFBB28', '#FF8042'][index % 4]} />
        ))}
      </Pie>
      <Tooltip />
    </PieChart>
  );
};

export default EmpenosPorTipoChart;
